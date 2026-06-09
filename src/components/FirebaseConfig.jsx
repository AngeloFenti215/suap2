import React, { useState } from 'react';
import { getFirebaseConfig, saveFirebaseConfig, clearFirebaseConfig, source } from '../firebase';
import { Database, Save, Trash2, Key, HelpCircle } from 'lucide-react';

export default function FirebaseConfig() {
  const { config } = getFirebaseConfig();
  
  const [formData, setFormData] = useState({
    apiKey: config?.apiKey || '',
    authDomain: config?.authDomain || '',
    projectId: config?.projectId || '',
    storageBucket: config?.storageBucket || '',
    messagingSenderId: config?.messagingSenderId || '',
    appId: config?.appId || '',
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value.trim() }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.apiKey || !formData.projectId) {
      setError('A API Key e o Project ID são obrigatórios.');
      return;
    }
    
    const saved = saveFirebaseConfig(formData);
    if (saved) {
      setSuccess('Configurações salvas! A página será reiniciada...');
      setError('');
    } else {
      setError('Falha ao salvar as configurações no navegador.');
    }
  };

  const handleClear = () => {
    if (window.confirm('Tem certeza de que deseja excluir estas configurações locais?')) {
      clearFirebaseConfig();
    }
  };

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto' }}>
      <div className="glass-panel">
        <div className="panel-header">
          <h2 className="panel-title">
            <Database size={24} className="logo-icon" />
            Configuração do Banco de Dados Firebase
          </h2>
        </div>

        {source === 'env' && (
          <div className="alert alert-info">
            <strong>Configurado via Env!</strong> Os parâmetros estão sendo carregados a partir das variáveis de ambiente do sistema (`.env` ou servidor Vercel). O formulário abaixo está em modo de visualização.
          </div>
        )}

        {source === 'local' && (
          <div className="alert alert-warning">
            <strong>Configuração Local!</strong> Os parâmetros estão sendo carregados do navegador (localStorage). Você pode limpá-los a qualquer momento para voltar ao padrão.
          </div>
        )}

        {source === 'none' && (
          <div className="alert alert-danger">
            <strong>Firebase Não Configurado!</strong> Insira as credenciais do seu projeto Firebase abaixo para que o sistema possa funcionar corretamente.
          </div>
        )}

        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} style={{ marginTop: '1.5rem' }}>
          <div className="form-group">
            <label className="form-label">API Key *</label>
            <input
              type="text"
              name="apiKey"
              value={formData.apiKey}
              onChange={handleChange}
              disabled={source === 'env'}
              className="form-control"
              placeholder="AIzaSy..."
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Project ID *</label>
              <input
                type="text"
                name="projectId"
                value={formData.projectId}
                onChange={handleChange}
                disabled={source === 'env'}
                className="form-control"
                placeholder="nome-do-projeto-123"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Auth Domain</label>
              <input
                type="text"
                name="authDomain"
                value={formData.authDomain}
                onChange={handleChange}
                disabled={source === 'env'}
                className="form-control"
                placeholder="nome-do-projeto.firebaseapp.com"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Storage Bucket</label>
              <input
                type="text"
                name="storageBucket"
                value={formData.storageBucket}
                onChange={handleChange}
                disabled={source === 'env'}
                className="form-control"
                placeholder="nome-do-projeto.appspot.com"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Messaging Sender ID</label>
              <input
                type="text"
                name="messagingSenderId"
                value={formData.messagingSenderId}
                onChange={handleChange}
                disabled={source === 'env'}
                className="form-control"
                placeholder="1234567890"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">App ID</label>
            <input
              type="text"
              name="appId"
              value={formData.appId}
              onChange={handleChange}
              disabled={source === 'env'}
              className="form-control"
              placeholder="1:12345:web:abcd"
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', justifyContent: 'flex-end' }}>
            {source === 'local' && (
              <button
                type="button"
                onClick={handleClear}
                className="btn btn-danger"
              >
                <Trash2 size={18} />
                Excluir Configuração Local
              </button>
            )}
            
            {source !== 'env' && (
              <button
                type="submit"
                className="btn btn-primary"
              >
                <Save size={18} />
                Salvar Configurações
              </button>
            )}
          </div>
        </form>

        <div style={{ marginTop: '2.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', fontSize: '1rem' }}>
            <HelpCircle size={18} className="logo-icon" />
            Como obter estes dados?
          </h4>
          <ol style={{ paddingLeft: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: '1.6' }}>
            <li>Acesse o <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>Console do Firebase</a>.</li>
            <li>Crie um projeto ou selecione um existente.</li>
            <li>No menu lateral, clique na engrenagem de configurações ⚙️ e selecione <strong>Configurações do Projeto</strong>.</li>
            <li>Na aba <strong>Geral</strong>, role até a seção "Seus aplicativos" e adicione um aplicativo do tipo <strong>Web (&lt;/&gt;)</strong> se não houver um.</li>
            <li>Copie o objeto <code>firebaseConfig</code> mostrado e cole os valores correspondentes nos campos deste formulário.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
