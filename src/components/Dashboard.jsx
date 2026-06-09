import React, { useEffect, useState } from 'react';
import { getStudents, getAllGrades } from '../services/db';
import { Users, GraduationCap, Award, BookOpen, UserPlus, FileSpreadsheet } from 'lucide-react';

export default function Dashboard({ setTab, students, grades }) {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalGrades: 0,
    averageGrade: 0,
    topStudent: null,
    topStudentAverage: 0,
    courseAverages: {}
  });

  useEffect(() => {
    calculateStats();
  }, [students, grades]);

  const calculateStats = () => {
    const totalStudents = students.length;
    const totalGrades = grades.length;

    // Calcular média geral
    let averageGrade = 0;
    if (totalGrades > 0) {
      const sum = grades.reduce((acc, curr) => acc + Number(curr.nota), 0);
      averageGrade = Number((sum / totalGrades).toFixed(2));
    }

    // Média de cada aluno e encontrar o melhor
    const studentGradesMap = {};
    grades.forEach((grade) => {
      if (!studentGradesMap[grade.aluno_id]) {
        studentGradesMap[grade.aluno_id] = [];
      }
      studentGradesMap[grade.aluno_id].push(Number(grade.nota));
    });

    let topStudent = null;
    let topStudentAverage = 0;

    Object.keys(studentGradesMap).forEach((alunoId) => {
      const notes = studentGradesMap[alunoId];
      const avg = notes.reduce((a, b) => a + b, 0) / notes.length;
      if (avg > topStudentAverage) {
        topStudentAverage = avg;
        topStudent = students.find(s => s.id === alunoId) || null;
      }
    });

    // Calcular média por curso
    const courseGrades = {};
    students.forEach(s => {
      const sGrades = grades.filter(g => g.aluno_id === s.id);
      if (sGrades.length > 0) {
        if (!courseGrades[s.curso]) {
          courseGrades[s.curso] = [];
        }
        sGrades.forEach(g => courseGrades[s.curso].push(Number(g.nota)));
      }
    });

    const courseAverages = {};
    Object.keys(courseGrades).forEach(course => {
      const notes = courseGrades[course];
      courseAverages[course] = Number((notes.reduce((a, b) => a + b, 0) / notes.length).toFixed(2));
    });

    setStats({
      totalStudents,
      totalGrades,
      averageGrade,
      topStudent,
      topStudentAverage: Number(topStudentAverage.toFixed(2)),
      courseAverages
    });
  };

  return (
    <div>
      {/* Cards de Estatísticas */}
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total de Alunos</div>
            <div className="stat-value">{stats.totalStudents}</div>
          </div>
          <div className="stat-icon-container blue">
            <Users size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Notas Lançadas</div>
            <div className="stat-value">{stats.totalGrades}</div>
          </div>
          <div className="stat-icon-container purple">
            <BookOpen size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Média Geral</div>
            <div className="stat-value" style={{ color: stats.averageGrade >= 7 ? 'var(--success)' : stats.averageGrade >= 5 ? 'var(--warning)' : 'var(--danger)' }}>
              {stats.averageGrade || '0.00'}
            </div>
          </div>
          <div className="stat-icon-container green">
            <GraduationCap size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Melhor Aluno</div>
            <div className="stat-value" style={{ fontSize: stats.topStudent ? '1.1rem' : '2rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '160px', marginTop: stats.topStudent ? '0.5rem' : '0' }}>
              {stats.topStudent ? stats.topStudent.nome : 'N/A'}
            </div>
            {stats.topStudent && (
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                Média: {stats.topStudentAverage}
              </div>
            )}
          </div>
          <div className="stat-icon-container amber">
            <Award size={24} />
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '2rem' }}>
        {/* Desempenho por Curso */}
        <div className="glass-panel" style={{ marginBottom: 0 }}>
          <div className="panel-header">
            <h3 className="panel-title">Média de Desempenho por Curso</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1rem' }}>
            {Object.keys(stats.courseAverages).length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center', padding: '2rem 0' }}>
                Nenhum dado de nota disponível para os cursos.
              </p>
            ) : (
              Object.keys(stats.courseAverages).map(course => {
                const avg = stats.courseAverages[course];
                const percentage = (avg / 10) * 100;
                let colorClass = 'var(--danger)';
                if (avg >= 7) colorClass = 'var(--success)';
                else if (avg >= 5) colorClass = 'var(--warning)';

                return (
                  <div key={course}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: '500' }}>{course}</span>
                      <span style={{ fontWeight: '600', color: colorClass }}>{avg} / 10</span>
                    </div>
                    <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${percentage}%`, background: colorClass, borderRadius: '4px', transition: 'var(--transition-smooth)' }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Atalhos Rápidos e Últimos Cadastrados */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-panel" style={{ flex: 1, padding: '1.5rem', marginBottom: 0 }}>
            <div className="panel-header" style={{ marginBottom: '1rem', paddingBottom: '0.75rem' }}>
              <h3 className="panel-title" style={{ fontSize: '1.1rem' }}>Ações Rápidas</h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <button className="btn btn-secondary" onClick={() => setTab('alunos')} style={{ height: '80px', flexDirection: 'column', gap: '0.35rem' }}>
                <UserPlus size={20} className="logo-icon" />
                <span>Cadastrar Aluno</span>
              </button>
              <button className="btn btn-secondary" onClick={() => setTab('notas')} style={{ height: '80px', flexDirection: 'column', gap: '0.35rem' }}>
                <FileSpreadsheet size={20} style={{ color: 'var(--success)' }} />
                <span>Lançar Notas</span>
              </button>
            </div>
          </div>

          <div className="glass-panel" style={{ flex: 1.5, padding: '1.5rem', marginBottom: 0 }}>
            <div className="panel-header" style={{ marginBottom: '1rem', paddingBottom: '0.75rem' }}>
              <h3 className="panel-title" style={{ fontSize: '1.1rem' }}>Alunos Recentes</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {students.slice(0, 3).length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem 0' }}>
                  Nenhum aluno cadastrado.
                </p>
              ) : (
                students.slice(0, 3).map(student => (
                  <div key={student.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '0.5rem 0.75rem' }}>
                    <img
                      src={student.imagem || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150'}
                      alt={student.nome}
                      style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover' }}
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150';
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.875rem', fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{student.nome}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Matrícula: {student.matricula}</div>
                    </div>
                    <span className="badge badge-blue" style={{ fontSize: '0.65rem' }}>{student.curso}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
