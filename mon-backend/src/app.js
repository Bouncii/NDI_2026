// src/app.js
import express from 'express';
import cors from 'cors';
import routes from './routes/index.js';
import { errorHandler } from './middlewares/errors.middleware.js';
// import { captchaApi, captchaStatic } from '../captcha/server/index.js';
// import { createGeminiRouter } from '../shared/geminiRoute.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));


app.use('/api', routes);


// app.use('/api/captcha', captchaApi);
// app.use('/captcha', captchaStatic);
// app.use('/api/gemini', createGeminiRouter(express));

app.use(errorHandler);

export default app;