import { db, storage } from '../firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  writeBatch
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const STUDENTS_COL = 'alunos';
const GRADES_COL = 'notas';

// Upload de fotos de alunos
export async function uploadStudentPhoto(studentId, file) {
  if (!storage) {
    throw new Error('Firebase Storage não está inicializado.');
  }
  const storageRef = ref(storage, `students/${studentId}_${Date.now()}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

// CRUD de Alunos
export async function getStudents() {
  if (!db) return [];
  try {
    const querySnapshot = await getDocs(collection(db, STUDENTS_COL));
    const students = [];
    querySnapshot.forEach((doc) => {
      students.push({ id: doc.id, ...doc.data() });
    });
    return students;
  } catch (error) {
    console.error("Erro ao carregar alunos:", error);
    throw error;
  }
}

export async function addStudent(studentData) {
  if (!db) throw new Error('Firebase Database não inicializado.');
  try {
    const docRef = await addDoc(collection(db, STUDENTS_COL), studentData);
    return docRef.id;
  } catch (error) {
    console.error("Erro ao adicionar aluno:", error);
    throw error;
  }
}

export async function updateStudent(id, studentData) {
  if (!db) throw new Error('Firebase Database não inicializado.');
  try {
    const studentRef = doc(db, STUDENTS_COL, id);
    await updateDoc(studentRef, studentData);
  } catch (error) {
    console.error("Erro ao atualizar aluno:", error);
    throw error;
  }
}

export async function deleteStudent(id) {
  if (!db) throw new Error('Firebase Database não inicializado.');
  try {
    // Excluir o documento do aluno
    await deleteDoc(doc(db, STUDENTS_COL, id));
    
    // Excluir em lote as notas associadas ao aluno
    const gradesQuery = query(collection(db, GRADES_COL), where('aluno_id', '==', id));
    const gradesSnapshot = await getDocs(gradesQuery);
    
    if (!gradesSnapshot.empty) {
      const batch = writeBatch(db);
      gradesSnapshot.forEach((doc) => {
        batch.delete(doc.ref);
      });
      await batch.commit();
    }
  } catch (error) {
    console.error("Erro ao excluir aluno e suas notas:", error);
    throw error;
  }
}

// CRUD de Notas
export async function getGradesByStudent(studentId) {
  if (!db) return [];
  try {
    const q = query(collection(db, GRADES_COL), where('aluno_id', '==', studentId));
    const querySnapshot = await getDocs(q);
    const grades = [];
    querySnapshot.forEach((doc) => {
      grades.push({ id: doc.id, ...doc.data() });
    });
    return grades;
  } catch (error) {
    console.error(`Erro ao carregar notas do aluno ${studentId}:`, error);
    throw error;
  }
}

export async function getAllGrades() {
  if (!db) return [];
  try {
    const querySnapshot = await getDocs(collection(db, GRADES_COL));
    const grades = [];
    querySnapshot.forEach((doc) => {
      grades.push({ id: doc.id, ...doc.data() });
    });
    return grades;
  } catch (error) {
    console.error("Erro ao carregar todas as notas:", error);
    throw error;
  }
}

export async function addGrade(gradeData) {
  if (!db) throw new Error('Firebase Database não inicializado.');
  try {
    const docRef = await addDoc(collection(db, GRADES_COL), gradeData);
    return docRef.id;
  } catch (error) {
    console.error("Erro ao salvar nota:", error);
    throw error;
  }
}

export async function deleteGrade(id) {
  if (!db) throw new Error('Firebase Database não inicializado.');
  try {
    await deleteDoc(doc(db, GRADES_COL, id));
  } catch (error) {
    console.error("Erro ao excluir nota:", error);
    throw error;
  }
}
