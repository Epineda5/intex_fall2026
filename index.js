require('dotenv').config();
process.env.NODE_ENV = process.env.NODE_ENV || 'development';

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
app.use((req, res, next) => {
  res.locals.currentPath = req.path;
  next();
});
// Makes the current URL available to every EJS page.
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

const knex = require("knex")({
    client: "pg",
    connection: {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: process.env.DB_PORT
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

app.use('/field', require('./middleware/auth').requireLogin, require('./routes/field'));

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

const host = process.env.NODE_ENV === 'development'
    ? '127.0.0.1'
    : '0.0.0.0';

app.listen(port, host, () => {
    console.log(`Server is running at http://localhost:${port}`);
});