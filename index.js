require('dotenv').config();

let express = require('express');
let path = require('path');
const Knex = require('knex');
let bodyParser = require('body-parser');
let session = require('express-session');

let app = express();

app.use(bodyParser.urlencoded({ extended: true}));
app.use(bodyParser.json());

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
// Allows the browser to access our CSS, images and JavaScript files.

const port = process.env.PORT || 3000;

if (!process.env.SESSION_SECRET) {
    if (process.env.NODE_ENV === 'production') {
        throw new Error('SESSION_SECRET is missing');
    }

    process.env.SESSION_SECRET =
        require('crypto').randomBytes(32).toString('hex');
}

if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 8 * 60 * 60 * 1000
    }
}));

const knex = require('knex')({
    client: 'pg',
    connection: {
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'temppass',
        database: process.env.DB_NAME || 'test2',
        port: process.env.DB_PORT || 5432
    }
});

function requireLogin(req, res, next){
    if(!req.session.loggedIn){
        return res.redirect('/');
    }else{
        next();
    }
}

app.use('/', require('./routes/public'));
// Connects the public website router to our Express server.

app.use('/', require('./routes/auth'));

app.use('/admin', require('./middleware/auth').requireLogin, require('./routes/admin'));
// Connects the admin portal router to our Express server.

app.post('/login', (req, res) => {
    knex.select('user_id').from('users')
    .where({ 'user_name': req.body.user_name })
    .andWhere({ 'user_password': req.body.user_password })
    .then( users => {
        if(users.length > 0){
            req.session.loggedIn = true;
            res.redirect('/');
        }else{
            res.redirect('/');
        }
    }).catch( err => {
        console.error(err);
        res.redirect('/');
    });
});

app.post('/logout', (req, res, next) => {
    req.session.destroy(err=> {
        if (err) return next(err);
        res.clearCookie('connect.sid');
        res.redirect('/');
    });
});

app.get('/users', requireLogin, (req, res) => {
    knex.select('*').from('users').then(users=> {
        res.render('users', { users: users });
    }).catch(err=> {
        console.error(err);
        res.redirect('/');
    });
});

app.get('/add', (req, res) => {
    res.render('add');
});

app.get('/about', (req, res) => {
    res.render('public/about');
});

app.post('/add-workshop', async (req, res) => {
  try {
    const { workshop_id, title, facilitator, location, description } = req.body;
    if (workshop_id) {
      await knex('workshops').where('workshop_id', workshop_id).update({ title, facilitator, location, description });
    } else {
      await knex('workshops').insert({ title, facilitator, location, description });
    }
    res.redirect('/');
  } catch (err) {
    console.error('Error adding/updating workshop:', err);
    res.status(500).send('Error adding/updating workshop');
  }
});

app.get('/edit', async (req, res) => {
  const workshopId = Number(req.query.id);

  try {
    const workshop = await knex('workshops')
      .where('workshop_id', workshopId)
      .first();

    if (!workshop) {
      return res.status(404).send('Workshop not found');
    }

    res.render('edit', { workshop });
  } catch (err) {
    console.error('Error loading workshop:', err);
    res.status(500).send('Error loading workshop');
  }
});

app.get('/remove-workshop', async (req, res) => {
  try {
    const workshop_id = Number(req.query.id);
    await knex('workshops').where('workshop_id', workshop_id).del();
    res.redirect('/');
  } catch (err) {
    console.error('Error removing workshop:', err);
    res.status(500).send('Error removing workshop');
  }
});

const host = process.env.NODE_ENV === 'development'
    ? '127.0.0.1'
    : '0.0.0.0';

app.listen(port, host, () => {
    console.log(`Server is running at http://localhost:${port}`);
});