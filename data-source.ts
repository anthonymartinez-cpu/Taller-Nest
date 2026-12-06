import 'dotenv/config';
import { DataSource } from 'typeorm';
import { opcionesBD } from './src/config/database.js';

export default new DataSource(opcionesBD());