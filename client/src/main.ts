import * as API from './api';
import { connectSocket, subscribe } from './socket';
import type { PriceUpdate, AlertPayload } from './types';

const loginBtn = document.getElementById('loginBtn') as HTMLButtonElement;

const loginMsg = document.getElementById('loginMsg') as HTMLElement;
const authCard = document.getElementById('authCard') as HTMLElement;
const controls = document.getElementById('controls') as HTMLElement;
const output = document.getElementById('output') as HTMLElement;
const pricesDiv = document.getElementById('prices') as HTMLElement;
const userArea = document.getElementById('userArea') as HTMLElement;
const userNameEl = document.getElementById('userName') as HTMLElement;
const logoutBtn = document.getElementById('logoutBtn') as HTMLButtonElement;

let jwtToken: string | null = null;
let socket: any = null;

function showLoggedIn(username: string) {
  authCard.style.display = 'none';
  controls.style.display = 'block';
  output.style.display = 'block';
  userArea.style.display = 'flex';
  userNameEl.textContent = username;
}

function handlePrice(p: PriceUpdate) {
  const line = document.createElement('div');
  line.className = 'price-line';
  line.innerHTML = `<div>${p.symbol}</div><div>$${p.price} <small class="muted">${new Date(p.ts).toLocaleTimeString()}</small></div>`;
  pricesDiv.prepend(line);
}
function handleAlert(a: AlertPayload) {
  const node = document.createElement('div');
  node.className = 'alert';
  node.textContent = `ALERT: ${a.symbol} @ ${a.price}`;
  pricesDiv.prepend(node);
}

loginBtn.onclick = async () => {
  const username = (document.getElementById('username') as HTMLInputElement).value.trim();
  const password = (document.getElementById('password') as HTMLInputElement).value.trim();
  loginMsg.textContent = 'Logging in...';
  try {
    const res = await API.login(username, password);
    if (!res.token) { loginMsg.textContent = res.message || 'Login failed'; return; }
    jwtToken = res.token;
    localStorage.setItem('jwtToken', jwtToken);
    localStorage.setItem('username', (res.user && res.user.username) || username);
    showLoggedIn((res.user && res.user.username) || username);
    connectSocket(jwtToken, handlePrice, handleAlert);
  } catch (err) {
    loginMsg.textContent = 'Network error';
  }
};

document.getElementById('subBtn')!.onclick = () => {
  const raw = (document.getElementById('symbolsInput') as HTMLInputElement).value;
  const symbols = raw.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  subscribe(symbols);
  pricesDiv.innerHTML = `Subscribed: ${symbols.join(', ')}<hr>` + pricesDiv.innerHTML;
};

document.getElementById('createAlertBtn')!.onclick = async () => {
  const symbol = (document.getElementById('alertSymbol') as HTMLInputElement).value.trim().toLowerCase();
  const condition = (document.getElementById('alertCond') as HTMLSelectElement).value as 'gt'|'lt';
  const threshold = Number((document.getElementById('alertThreshold') as HTMLInputElement).value);
  const alertMsg = document.getElementById('alertMsg') as HTMLElement;
  alertMsg.textContent = 'Creating...';
  try {
    const res = await API.createAlert(jwtToken, { symbol, condition, threshold });
    alertMsg.textContent = res.message || (res.id ? 'Created' : 'Error');
  } catch {
    alertMsg.textContent = 'Network error';
  }
};