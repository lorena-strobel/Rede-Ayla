import axios from 'axios';

export const api = axios.create({
  baseURL: 'https://unhook-diligent-backlash.ngrok-free.dev/api', 
  headers: { 'ngrok-skip-browser-warning': 'true', },
  timeout: 5000,
});