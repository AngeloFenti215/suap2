import React, { useState, useEffect } from 'react';
import { initialized, source } from './firebase';
import { getStudents, getAllGrades } from './services/db';

// Componentes das abas
import Dashboard from './components/Dashboard';
import Alunos from './components/Alunos';
import Notas from './components/Notas';
import FirebaseConfig from './components/FirebaseConfig';

// Ícones do Lucide
import { 
  LayoutDashboard, GraduationCap, FileSpreadsheet, Settings, 
  BookOpen, Database, ShieldAlert, CheckCircle, RefreshCw
} from 'lucide-react';

import './App.css';

export default function App() {
  const [tab, setTab] = useState('dashboard');
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');

  // Carregar dados gerais do banco
  const fetchData = async () => {
    if (!initialized) return;
    try {
      setLoading(true);
      setGlobalError('');
      
      const studentsList = await getStudents();
      const gradesList = await getAllGrades();
      
      // Ordenar alunos por nome
      studentsList.sort((a, b) => a.nome.localeCompare(b.nome));
      
      setStudents(studentsList);
      setGrades(gradesList);
    } catch (err) {
      console.error(err);
      setGlobalError('Não foi possível conectar ao Firebase. Verifique se as credenciais e as regras do Firestore estão configuradas corretamente.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialized) {
      fetchData();
    } else {
      // Se não estiver inicializado, força a aba de configuração
      setTab('config');
    }
  }, []);

  const renderContent = () => {
    if (!initialized) {
      return <FirebaseConfig />;
    }

    switch (tab) {
      case 'dashboard':
        return <Dashboard setTab={setTab} students={students} grades={grades} />;
      case 'alunos':
        return <Alunos students={students} refreshData={fetchData} />;
      case 'notas':
        return <Notas students={students} allGrades={grades} refreshData={fetchData} />;
      case 'config':
        return <FirebaseConfig />;
      default:
        return <Dashboard setTab={setTab} students={students} grades={grades} />;
    }
  };

  const getPageTitle = () => {
    switch (tab) {
      case 'dashboard':
        return { title: 'Painel Geral', desc: 'Resumo das estatísticas de desempenho e alunos' };
      case 'alunos':
        return { title: 'Gestão de Alunos', desc: 'Cadastre, edite e acompanhe o perfil dos estudantes' };
      case 'notas':
        return { title: 'Lançamento de Notas', desc: 'Monitore as médias e lance notas acadêmicas por semestre' };
      case 'config':
        return { title: 'Configurações de Banco de Dados', desc: 'Gerencie as credenciais e chaves do Firebase' };
      default:
        return { title: 'Controle Acadêmico', desc: '' };
    }
  };

  const { title, desc } = getPageTitle();

  return (
    <div className="app-container">
      {/* Efeitos visuais de fundo */}
      <div className="bg-glow-effect" />
      <div className="bg-glow-effect-bottom" />

      {/* Sidebar de Navegação */}
      <aside className="sidebar">
        <div className="logo-container">
          <BookOpen className="logo-icon" size={28} />
          <span className="logo-text">Controle Acadêmico</span>
        </div>

        <nav style={{ flex: 1 }}>
          <ul className="nav-links">
            {initialized && (
              <>
                <li>
                  <div 
                    className={`nav-item ${tab === 'dashboard' ? 'active' : ''}`}
                    onClick={() => setTab('dashboard')}
                  >
                    <LayoutDashboard size={20} />
                    Painel Geral
                  </div>
                </li>
                <li>
                  <div 
                    className={`nav-item ${tab === 'alunos' ? 'active' : ''}`}
                    onClick={() => setTab('alunos')}
                  >
                    <GraduationCap size={20} />
                    Alunos
                  </div>
                </li>
                <li>
                  <div 
                    className={`nav-item ${tab === 'notas' ? 'active' : ''}`}
                    onClick={() => setTab('notas')}
                  >
                    <FileSpreadsheet size={20} />
                    Notas
                  </div>
                </li>
              </>
            )}
            <li>
              <div 
                className={`nav-item ${tab === 'config' ? 'active' : ''}`}
                onClick={() => setTab('config')}
              >
                <Settings size={20} />
                Banco Firebase
              </div>
            </li>
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div className="user-badge">
            <div className="user-info">
              <span className="user-name">Painel Acadêmico</span>
              <span className="user-role" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.15rem' }}>
                {initialized ? (
                  <>
                    <CheckCircle size={10} style={{ color: 'var(--success)' }} />
                    Conectado ({source})
                  </>
                ) : (
                  <>
                    <ShieldAlert size={10} style={{ color: 'var(--danger)' }} />
                    Desconectado
                  </>
                )}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <main className="main-content">
        <header className="page-header">
          <div>
            <h1 className="page-title">{title}</h1>
            <p className="page-subtitle">{desc}</p>
          </div>
          {initialized && (
            <button 
              className="btn btn-secondary btn-icon" 
              onClick={fetchData} 
              disabled={loading}
              title="Recarregar dados"
            >
              <RefreshCw size={16} className={loading ? 'spin-animation' : ''} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
            </button>
          )}
        </header>

        {globalError && (
          <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <ShieldAlert size={24} style={{ color: 'var(--danger)', flexShrink: 0 }} />
            <div>
              <strong>Erro de Conexão:</strong> {globalError}
            </div>
          </div>
        )}

        {/* Renderização Dinâmica */}
        <div style={{ marginTop: '1rem' }}>
          {loading && students.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '50vh', color: 'var(--text-secondary)' }}>
              <RefreshCw className="spin-animation" size={32} style={{ animation: 'spin 1s linear infinite', marginBottom: '1rem' }} />
              <p>Carregando dados acadêmicos...</p>
            </div>
          ) : (
            renderContent()
          )}
        </div>
      </main>

      {/* Estilo CSS Adicional para Animação de Spin */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
