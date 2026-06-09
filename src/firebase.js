import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Obtém as credenciais do Firebase dos envs ou localStorage
export function getFirebaseConfig() {
  const envConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };

  const hasEnv = !!(envConfig.apiKey && envConfig.projectId);

  if (hasEnv) {
    return { config: envConfig, source: 'env' };
  }

  try {
    const local = localStorage.getItem('academic_control_firebase_config');
    if (local) {
      const parsed = JSON.parse(local);
      if (parsed.apiKey && parsed.projectId) {
        return { config: parsed, source: 'local' };
      }
    }
  } catch (e) {
    console.error('Erro ao ler configuração do Firebase no localStorage:', e);
  }

  return { config: null, source: 'none' };
}

let app = null;
let db = null;
let storage = null;
let initialized = false;

const { config, source } = getFirebaseConfig();

if (config) {
  try {
    app = initializeApp(config);
    db = getFirestore(app);
    storage = getStorage(app);
    initialized = true;
    console.log(`Firebase inicializado com sucesso via [${source}].`);
  } catch (e) {
    console.error('Falha ao inicializar o Firebase com a configuração atual:', e);
  }
}

export { app, db, storage, initialized, source };

// Salva e recarrega as credenciais inseridas na UI
export function saveFirebaseConfig(newConfig) {
  try {
    localStorage.setItem('academic_control_firebase_config', JSON.stringify(newConfig));
    window.location.reload();
    return true;
  } catch (e) {
    console.error('Erro ao salvar configuração dinamicamente:', e);
    return false;
  }
}

// Limpa as credenciais locais e recarrega
export function clearFirebaseConfig() {
  localStorage.removeItem('academic_control_firebase_config');
  window.location.reload();
}
