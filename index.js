require('dotenv').config();
process.env.NODE_ENV = process.env.NODE_ENV || 'development';

let express = require('express');
let path = require('path');
let bodyParser = require('body-parser');
let session = require('express-session');
const db = require('./config/db');
const PgSession = require('connect-pg-simple')(session);

let app = express();

app.use('/field/submit', bodyParser.urlencoded({
    extended: true,
    limit: '4mb'
}));

// Allow larger submissions containing compressed photos.

app.use(bodyParser.urlencoded({ extended: true }));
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
    store: new PgSession({
        pool: {
            query: async (text, params) => {
                const connection = await db.client.acquireConnection();

                try {
                    return await connection.query(text, params);
                } finally {
                    await db.client.releaseConnection(connection);
                }
            }
        },
        schemaName: 'src',
        tableName: 'staff_sessions',
        createTableIfMissing: false
    }),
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

app.use('/', require('./routes/public'));
// Connects the public website router to our Express server.

app.use('/', require('./routes/auth'));

app.use('/admin', require('./middleware/auth').requireLogin, require('./routes/admin'));
// Connects the admin portal router to our Express server.

app.use('/field', require('./middleware/auth').requireLogin, require('./routes/field'));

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