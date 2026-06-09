import React, { useState, useEffect } from 'react';
import { getGradesByStudent, addGrade, deleteGrade } from '../services/db';
import { 
  FileSpreadsheet, Plus, Trash2, Search, GraduationCap, 
  BookOpen, Calendar, HelpCircle, ShieldAlert, Award
} from 'lucide-react';

export default function Notas({ students, refreshData, allGrades }) {
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentGrades, setStudentGrades] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    disciplina: '',
    nota: '',
    semestre: ''
  });

  // Carregar notas quando o aluno selecionado mudar
  useEffect(() => {
    if (selectedStudent) {
      loadStudentGrades(selectedStudent.id);
    } else {
      setStudentGrades([]);
    }
    setError('');
  }, [selectedStudent, allGrades]);

  const loadStudentGrades = async (studentId) => {
    try {
      setLoading(true);
      const grades = await getGradesByStudent(studentId);
      // Ordenar por semestre e disciplina
      grades.sort((a, b) => a.semestre.localeCompare(b.semestre) || a.disciplina.localeCompare(b.disciplina));
      setStudentGrades(grades);
    } catch (err) {
      console.error(err);
      setError('Erro ao carregar histórico de notas.');
    } finally {
      setLoading(false);
    }
  };

  // Alterações no formulário
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Submit Grade
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStudent) return;
    if (!formData.disciplina || formData.nota === '' || !formData.semestre) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    const noteNum = Number(formData.nota);
    if (isNaN(noteNum) || noteNum < 0 || noteNum > 10) {
      setError('A nota deve ser um número decimal de 0 a 10.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      await addGrade({
        aluno_id: selectedStudent.id,
        disciplina: formData.disciplina,
        nota: noteNum,
        semestre: formData.semestre
      });

      // Limpar formulário
      setFormData({
        disciplina: '',
        nota: '',
        semestre: ''
      });

      refreshData(); // atualiza grades globais
    } catch (err) {
      setError(err.message || 'Erro ao lançar nota.');
    } finally {
      setLoading(false);
    }
  };

  // Delete Grade
  const handleDeleteGrade = async (gradeId) => {
    if (window.confirm('Tem certeza de que deseja excluir esta nota?')) {
      try {
        setLoading(true);
        await deleteGrade(gradeId);
        refreshData();
      } catch (err) {
        alert(err.message || 'Erro ao excluir nota.');
      } finally {
        setLoading(false);
      }
    }
  };

  // Calcular média do aluno selecionado
  const calculateStudentGPA = () => {
    if (studentGrades.length === 0) return 0;
    const sum = studentGrades.reduce((acc, curr) => acc + Number(curr.nota), 0);
    return Number((sum / studentGrades.length).toFixed(2));
  };

  const studentGPA = calculateStudentGPA();

  // Obter badge de status do aluno
  const getStatusBadge = (gpa) => {
    if (studentGrades.length === 0) return <span className="badge badge-blue">Sem Notas</span>;
    if (gpa >= 7.0) return <span className="badge badge-success">Aprovado</span>;
    if (gpa >= 5.0) return <span className="badge badge-warning">Recuperação</span>;
    return <span className="badge badge-danger">Reprovado</span>;
  };

  // Filtrar lista de alunos
  const filteredStudents = students.filter(student => 
    student.nome.toLowerCase().includes(search.toLowerCase()) ||
    student.matricula.toLowerCase().includes(search.toLowerCase())
  );

  // Calcular média de todos os alunos individualmente para exibir na barra lateral
  const getStudentGPAMap = () => {
    const map = {};
    students.forEach(s => {
      const sGrades = allGrades.filter(g => g.aluno_id === s.id);
      if (sGrades.length === 0) {
        map[s.id] = null;
      } else {
        const sum = sGrades.reduce((acc, curr) => acc + Number(curr.nota), 0);
        map[s.id] = Number((sum / sGrades.length).toFixed(2));
      }
    });
    return map;
  };

  const studentGPAMap = getStudentGPAMap();

  return (
    <div className="glass-panel">
      <div className="panel-header">
        <h2 className="panel-title">
          <FileSpreadsheet size={24} className="logo-icon" />
          Lançamento de Notas
        </h2>
      </div>

      <div className="grades-list-container">
        {/* Painel Esquerdo: Seleção de Alunos */}
        <div>
          <div className="search-container" style={{ marginBottom: '1rem' }}>
            <div className="search-input-wrapper">
              <Search className="search-icon" size={16} />
              <input
                type="text"
                className="form-control search-control"
                style={{ padding: '0.5rem 1rem 0.5rem 2.5rem', fontSize: '0.85rem' }}
                placeholder="Filtrar alunos..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="student-selector">
            {filteredStudents.length === 0 ? (
              <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)', padding: '1rem 0' }}>
                Nenhum aluno.
              </p>
            ) : (
              filteredStudents.map(student => {
                const gpa = studentGPAMap[student.id];
                const isActive = selectedStudent?.id === student.id;
                
                return (
                  <div 
                    key={student.id} 
                    className={`grades-student-card ${isActive ? 'active' : ''}`}
                    onClick={() => setSelectedStudent(student)}
                  >
                    <img
                      src={student.imagem || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150'}
                      alt={student.nome}
                      style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-color)' }}
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150';
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0, paddingLeft: '0.75rem' }}>
                      <div style={{ fontSize: '0.875rem', fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: isActive ? 'var(--text-primary)' : 'inherit' }}>{student.nome}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Matrícula: {student.matricula}</div>
                    </div>
                    {gpa !== null ? (
                      <span 
                        className="badge" 
                        style={{ 
                          fontSize: '0.7rem', 
                          background: gpa >= 7 ? 'rgba(16, 185, 129, 0.1)' : gpa >= 5 ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                          color: gpa >= 7 ? 'var(--success)' : gpa >= 5 ? 'var(--warning)' : 'var(--danger)',
                          border: 'none'
                        }}
                      >
                        {gpa}
                      </span>
                    ) : (
                      <span className="badge" style={{ fontSize: '0.7rem', background: 'rgba(255,255,255,0.03)', color: 'var(--text-muted)', border: 'none' }}>
                        -
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Painel Direito: Lançamento e Histórico */}
        <div>
          {selectedStudent ? (
            <div>
              {/* Header do Perfil do Aluno Selecionado */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.25rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <img
                    src={selectedStudent.imagem || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150'}
                    alt={selectedStudent.nome}
                    style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border-color)' }}
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150';
                    }}
                  />
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>{selectedStudent.nome}</h3>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', gap: '0.75rem', marginTop: '0.2rem' }}>
                      <span>{selectedStudent.curso}</span>
                      <span>•</span>
                      <span>{selectedStudent.periodo}</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.35rem' }}>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>Média de Notas</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '1.5rem', fontWeight: '700', color: studentGPA >= 7 ? 'var(--success)' : studentGPA >= 5 ? 'var(--warning)' : 'var(--danger)' }}>
                      {studentGPA || '0.00'}
                    </span>
                    {getStatusBadge(studentGPA)}
                  </div>
                </div>
              </div>

              {error && (
                <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center' }}>
                  <ShieldAlert size={18} style={{ marginRight: '0.5rem', flexShrink: 0 }} />
                  <span>{error}</span>
                </div>
              )}

              {/* Form Lançar Nota */}
              <div className="glass-panel" style={{ padding: '1.25rem', background: 'rgba(0, 0, 0, 0.1)', marginBottom: '1.5rem' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Plus size={16} className="logo-icon" />
                  Lançar Nova Nota
                </h4>

                <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '0.75rem', alignItems: 'flex-end' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Disciplina *</label>
                    <input
                      type="text"
                      name="disciplina"
                      value={formData.disciplina}
                      onChange={handleInputChange}
                      className="form-control"
                      style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}
                      placeholder="Ex: Banco de Dados"
                      required
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Nota (0 - 10) *</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="10"
                      name="nota"
                      value={formData.nota}
                      onChange={handleInputChange}
                      className="form-control"
                      style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}
                      placeholder="Ex: 8.5"
                      required
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Semestre *</label>
                    <input
                      type="text"
                      name="semestre"
                      value={formData.semestre}
                      onChange={handleInputChange}
                      className="form-control"
                      style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}
                      placeholder="Ex: 2026.1"
                      required
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="btn btn-primary" 
                    style={{ height: '38px', padding: '0 1rem' }}
                    disabled={loading}
                  >
                    Gravar
                  </button>
                </form>
              </div>

              {/* Tabela de Notas */}
              <div className="table-wrapper">
                <h4 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <BookOpen size={16} className="logo-icon" />
                  Histórico de Disciplinas
                </h4>

                {studentGrades.length === 0 ? (
                  <p style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)', padding: '2rem 0', background: 'rgba(255,255,255,0.01)', borderRadius: '8px' }}>
                    Nenhuma nota lançada para este aluno.
                  </p>
                ) : (
                  <table className="custom-table" style={{ background: 'rgba(0,0,0,0.1)', borderRadius: '8px', overflow: 'hidden' }}>
                    <thead>
                      <tr>
                        <th>Disciplina</th>
                        <th>Semestre</th>
                        <th>Nota</th>
                        <th style={{ textAlign: 'right' }}>Ação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentGrades.map((g) => (
                        <tr key={g.id}>
                          <td style={{ fontWeight: '500' }}>{g.disciplina}</td>
                          <td>
                            <span className="badge badge-blue" style={{ fontSize: '0.65rem' }}>{g.semestre}</span>
                          </td>
                          <td>
                            <span 
                              style={{ 
                                fontWeight: '700', 
                                color: g.nota >= 7 ? 'var(--success)' : g.nota >= 5 ? 'var(--warning)' : 'var(--danger)' 
                              }}
                            >
                              {g.nota.toFixed(1)}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                              <button
                                className="btn btn-danger btn-icon"
                                style={{ padding: '0.35rem' }}
                                title="Excluir Nota"
                                onClick={() => handleDeleteGrade(g.id)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '300px', color: 'var(--text-secondary)' }}>
              <GraduationCap size={48} style={{ strokeWidth: '1.2', color: 'var(--border-color)', marginBottom: '1rem' }} />
              <p style={{ fontSize: '0.95rem' }}>Selecione um aluno na lista ao lado para lançar ou ver notas.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
