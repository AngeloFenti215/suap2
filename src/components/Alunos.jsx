import React, { useState } from 'react';
import { addStudent, updateStudent, deleteStudent } from '../services/db';
import { compressImage } from '../utils/image';
import { 
  UserPlus, Search, Edit2, Trash2, X, Upload, 
  Mail, Calendar, Briefcase, GraduationCap, ShieldAlert 
} from 'lucide-react';

export default function Alunos({ students, refreshData }) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    nome: '',
    matricula: '',
    curso: '',
    periodo: '',
    email: '',
    imagem: ''
  });

  // Handle open modal
  const openModal = (student = null) => {
    if (student) {
      setEditingStudent(student);
      setFormData({
        nome: student.nome,
        matricula: student.matricula,
        curso: student.curso,
        periodo: student.periodo,
        email: student.email,
        imagem: student.imagem || ''
      });
    } else {
      setEditingStudent(null);
      setFormData({
        nome: '',
        matricula: '',
        curso: '',
        periodo: '',
        email: '',
        imagem: ''
      });
    }
    setError('');
    setModalOpen(true);
  };

  // Handle Input Changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handle File Input Change (Compress to Base64)
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setLoading(true);
      const base64 = await compressImage(file, 200, 200);
      setFormData(prev => ({ ...prev, imagem: base64 }));
      setError('');
    } catch (err) {
      setError(err.message || 'Erro ao processar imagem.');
    } finally {
      setLoading(false);
    }
  };

  // Submit Form
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nome || !formData.matricula || !formData.curso || !formData.periodo || !formData.email) {
      setError('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      if (editingStudent) {
        await updateStudent(editingStudent.id, formData);
      } else {
        await addStudent(formData);
      }

      setModalOpen(false);
      refreshData();
    } catch (err) {
      setError(err.message || 'Erro ao salvar informações do aluno.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Delete Student
  const handleDelete = async (id, name) => {
    if (window.confirm(`Tem certeza que deseja excluir o aluno "${name}"? Todas as notas dele também serão excluídas permanente.`)) {
      try {
        setLoading(true);
        await deleteStudent(id);
        refreshData();
      } catch (err) {
        alert(err.message || 'Erro ao excluir aluno.');
      } finally {
        setLoading(false);
      }
    }
  };

  // Filter students
  const filteredStudents = students.filter(student => 
    student.nome.toLowerCase().includes(search.toLowerCase()) ||
    student.matricula.toLowerCase().includes(search.toLowerCase()) ||
    student.curso.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="glass-panel">
      <div className="panel-header">
        <h2 className="panel-title">
          <GraduationCap size={24} className="logo-icon" />
          Gerenciamento de Alunos
        </h2>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <UserPlus size={18} />
          Cadastrar Aluno
        </button>
      </div>

      {/* Busca */}
      <div className="search-container">
        <div className="search-input-wrapper">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            className="form-control search-control"
            placeholder="Pesquisar por nome, matrícula ou curso..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Tabela de Alunos */}
      <div className="table-wrapper">
        {filteredStudents.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-secondary)' }}>
            Nenhum aluno encontrado.
          </div>
        ) : (
          <table className="custom-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Matrícula</th>
                <th>Curso</th>
                <th>Período</th>
                <th style={{ textAlign: 'right' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student.id}>
                  <td>
                    <div className="table-avatar-cell">
                      <img
                        className="table-avatar"
                        src={student.imagem || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150'}
                        alt={student.nome}
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150';
                        }}
                      />
                      <div>
                        <div className="table-student-name">{student.nome}</div>
                        <div className="table-student-email">{student.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span style={{ fontFamily: 'monospace', fontWeight: '500' }}>
                      {student.matricula}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-blue">{student.curso}</span>
                  </td>
                  <td>{student.periodo}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <button
                        className="btn btn-secondary btn-icon"
                        title="Editar"
                        onClick={() => openModal(student)}
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        className="btn btn-danger btn-icon"
                        title="Excluir"
                        onClick={() => handleDelete(student.id, student.nome)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal de Cadastro/Edição */}
      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingStudent ? 'Editar Aluno' : 'Cadastrar Aluno'}
              </h3>
              <button 
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                onClick={() => setModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && (
                  <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center' }}>
                    <ShieldAlert size={18} style={{ marginRight: '0.5rem', flexShrink: 0 }} />
                    <span>{error}</span>
                  </div>
                )}

                {/* Upload Foto do Aluno */}
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label className="form-label" style={{ textAlign: 'center' }}>Foto do Aluno</label>
                  <label className="image-upload-wrapper">
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleFileChange} 
                      style={{ display: 'none' }} 
                    />
                    <img 
                      className="image-preview"
                      src={formData.imagem || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150'}
                      alt="Preview"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150';
                      }}
                    />
                    <Upload size={16} className="upload-icon" />
                    <span className="upload-text">Clique para selecionar foto</span>
                  </label>
                </div>

                <div className="form-group">
                  <label className="form-label">Nome Completo *</label>
                  <input
                    type="text"
                    name="nome"
                    value={formData.nome}
                    onChange={handleInputChange}
                    className="form-control"
                    placeholder="Nome do aluno"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Matrícula *</label>
                    <input
                      type="text"
                      name="matricula"
                      value={formData.matricula}
                      onChange={handleInputChange}
                      className="form-control"
                      placeholder="Ex: 2026102390"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">E-mail *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="form-control"
                      placeholder="aluno@escola.com"
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Curso *</label>
                    <input
                      type="text"
                      name="curso"
                      value={formData.curso}
                      onChange={handleInputChange}
                      className="form-control"
                      placeholder="Ex: Análise de Sistemas"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Período *</label>
                    <input
                      type="text"
                      name="periodo"
                      value={formData.periodo}
                      onChange={handleInputChange}
                      className="form-control"
                      placeholder="Ex: 3º Período"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setModalOpen(false)}
                  disabled={loading}
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? 'Salvando...' : 'Salvar Aluno'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
