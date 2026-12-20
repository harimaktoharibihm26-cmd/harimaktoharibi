import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { limit, where } from 'firebase/firestore';
import { listCollection, formatFriendlyFirestoreError } from '../lib/firebase';
import { useAuth } from './AuthContext';
import {
  countMissingSeedStudents,
  countOldClasses,
  countOldStudents,
  isSeedReplaceMarkedCompleted,
  markSeedReplaceCompleted,
  replaceWithSeedStudents250,
} from '../data/importSeedStudents';
import type {
  AcademicYear,
  ActivityLog,
  AkpdAnalysis,
  AkpdQuestion,
  AkpdResponse,
  CaseFollowup,
  ClassRoom,
  CounselingAgenda,
  CounselingCase,
  CounselingForm,
  CounselingLetter,
  CounselingProgram,
  CounselingReport,
  CounselingRpl,
  CounselingService,
  Student,
  StudentHistory,
  UserAccount,
  UserInvite,
} from '../types/models';

export interface DataContextValue {
  loading: boolean;
  error: string | null;
  classes: ClassRoom[];
  academicYears: AcademicYear[];
  students: Student[];
  services: CounselingService[];
  cases: CounselingCase[];
  followups: CaseFollowup[];
  history: StudentHistory[];
  agendas: CounselingAgenda[];
  rpls: CounselingRpl[];
  programs: CounselingProgram[];
  akpdQuestions: AkpdQuestion[];
  akpdResponses: AkpdResponse[];
  akpdAnalyses: AkpdAnalysis[];
  forms: CounselingForm[];
  letters: CounselingLetter[];
  reports: CounselingReport[];
  users: UserAccount[];
  invites: UserInvite[];
  activityLogs: ActivityLog[];
  refreshAll: () => Promise<void>;
  refreshCollection: (key: DataCollectionKey) => Promise<void>;
}

export type DataCollectionKey =
  | 'classes'
  | 'academicYears'
  | 'students'
  | 'services'
  | 'cases'
  | 'followups'
  | 'history'
  | 'agendas'
  | 'rpls'
  | 'programs'
  | 'akpdQuestions'
  | 'akpdResponses'
  | 'akpdAnalyses'
  | 'forms'
  | 'letters'
  | 'reports'
  | 'users'
  | 'invites'
  | 'activityLogs';

const DataContext = createContext<DataContextValue | null>(null);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authReady, firebaseUser, profile, role, schoolProfile, isStaff, isGuruBK, isSuperAdmin, isWaliKelas, isKepalaSekolah } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialStaffLoaded, setInitialStaffLoaded] = useState(false);
  const seedingRef = useRef(false);

  const [classes, setClasses] = useState<ClassRoom[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [services, setServices] = useState<CounselingService[]>([]);
  const [cases, setCases] = useState<CounselingCase[]>([]);
  const [followups, setFollowups] = useState<CaseFollowup[]>([]);
  const [history, setHistory] = useState<StudentHistory[]>([]);
  const [agendas, setAgendas] = useState<CounselingAgenda[]>([]);
  const [rpls, setRpls] = useState<CounselingRpl[]>([]);
  const [programs, setPrograms] = useState<CounselingProgram[]>([]);
  const [akpdQuestions, setAkpdQuestions] = useState<AkpdQuestion[]>([]);
  const [akpdResponses, setAkpdResponses] = useState<AkpdResponse[]>([]);
  const [akpdAnalyses, setAkpdAnalyses] = useState<AkpdAnalysis[]>([]);
  const [forms, setForms] = useState<CounselingForm[]>([]);
  const [letters, setLetters] = useState<CounselingLetter[]>([]);
  const [reports, setReports] = useState<CounselingReport[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [invites, setInvites] = useState<UserInvite[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  const assignedClass = profile?.assignedClass || '';

  const refreshCollection = useCallback(
    async (key: DataCollectionKey) => {
      if (!firebaseUser) return;
      if (!isStaff && key !== 'akpdQuestions') return;
      try {
        switch (key) {
          case 'classes':
            setClasses(await listCollection<ClassRoom>('classes', [limit(100)]));
            break;
          case 'academicYears':
            setAcademicYears(await listCollection<AcademicYear>('academic_years', [limit(50)]));
            break;
          case 'students':
            if (isWaliKelas) {
              setStudents(
                assignedClass
                  ? await listCollection<Student>('students', [
                      where('kelas', '==', assignedClass),
                      limit(300),
                    ])
                  : []
              );
            } else {
              setStudents(await listCollection<Student>('students', [limit(500)]));
            }
            break;
          case 'services':
            if (isWaliKelas) {
              setServices(
                assignedClass
                  ? await listCollection<CounselingService>('counseling_services', [
                      where('isConfidential', '==', false),
                      where('kelas', '==', assignedClass),
                      limit(300),
                    ])
                  : []
              );
            } else if (isKepalaSekolah) {
              setServices(
                await listCollection<CounselingService>('counseling_services', [
                  where('isConfidential', '==', false),
                  limit(400),
                ])
              );
            } else {
              setServices(
                await listCollection<CounselingService>('counseling_services', [limit(500)])
              );
            }
            break;
          case 'cases':
            if (isGuruBK) {
              setCases(await listCollection<CounselingCase>('counseling_cases', [limit(400)]));
            } else {
              setCases([]);
            }
            break;
          case 'followups':
            if (isGuruBK) {
              setFollowups(await listCollection<CaseFollowup>('case_followups', [limit(400)]));
            } else {
              setFollowups([]);
            }
            break;
          case 'history':
            if (isWaliKelas) {
              setHistory(
                assignedClass
                  ? await listCollection<StudentHistory>('student_history', [
                      where('isConfidential', '==', false),
                      where('kelas', '==', assignedClass),
                      limit(300),
                    ])
                  : []
              );
            } else if (isKepalaSekolah) {
              setHistory(
                await listCollection<StudentHistory>('student_history', [
                  where('isConfidential', '==', false),
                  limit(300),
                ])
              );
            } else {
              setHistory(await listCollection<StudentHistory>('student_history', [limit(500)]));
            }
            break;
          case 'agendas':
            setAgendas(await listCollection<CounselingAgenda>('counseling_agendas', [limit(300)]));
            break;
          case 'rpls':
            setRpls(await listCollection<CounselingRpl>('counseling_rpl', [limit(300)]));
            break;
          case 'programs':
            setPrograms(await listCollection<CounselingProgram>('counseling_programs', [limit(300)]));
            break;
          case 'akpdQuestions':
            setAkpdQuestions(await listCollection<AkpdQuestion>('akpd_questions', [limit(200)]));
            break;
          case 'akpdResponses':
            if (isGuruBK || isKepalaSekolah) {
              setAkpdResponses(await listCollection<AkpdResponse>('akpd_responses', [limit(500)]));
            } else {
              setAkpdResponses(
                await listCollection<AkpdResponse>('akpd_responses', [
                  where('createdBy', '==', firebaseUser.uid),
                  limit(100),
                ])
              );
            }
            break;
          case 'akpdAnalyses':
            setAkpdAnalyses(await listCollection<AkpdAnalysis>('akpd_analysis', [limit(100)]));
            break;
          case 'forms':
            if (isGuruBK) {
              setForms(await listCollection<CounselingForm>('counseling_forms', [limit(400)]));
            } else if (isKepalaSekolah) {
              setForms(
                await listCollection<CounselingForm>('counseling_forms', [
                  where('isConfidential', '==', false),
                  limit(300),
                ])
              );
            } else {
              setForms([]);
            }
            break;
          case 'letters':
            if (isGuruBK || isKepalaSekolah) {
              setLetters(await listCollection<CounselingLetter>('counseling_letters', [limit(300)]));
            } else {
              setLetters([]);
            }
            break;
          case 'reports':
            if (isGuruBK || isKepalaSekolah) {
              setReports(await listCollection<CounselingReport>('counseling_reports', [limit(200)]));
            } else {
              setReports([]);
            }
            break;
          case 'users':
            if (isSuperAdmin) {
              setUsers(await listCollection<UserAccount>('users', [limit(100)]));
            } else {
              setUsers([]);
            }
            break;
          case 'invites':
            if (isSuperAdmin) {
              setInvites(await listCollection<UserInvite>('user_invites', [limit(100)]));
            } else {
              setInvites([]);
            }
            break;
          case 'activityLogs':
            if (isSuperAdmin) {
              setActivityLogs(await listCollection<ActivityLog>('activity_logs', [limit(200)]));
            } else {
              setActivityLogs([]);
            }
            break;
        }
      } catch (err) {
        setError(formatFriendlyFirestoreError(err));
      }
    },
    [firebaseUser, isStaff, isGuruBK, isSuperAdmin, isWaliKelas, isKepalaSekolah, assignedClass]
  );

  const refreshAll = useCallback(async () => {
    if (!firebaseUser) {
      setClasses([]);
      setAcademicYears([]);
      setStudents([]);
      setServices([]);
      setCases([]);
      setFollowups([]);
      setHistory([]);
      setAgendas([]);
      setRpls([]);
      setPrograms([]);
      setAkpdQuestions([]);
      setAkpdResponses([]);
      setAkpdAnalyses([]);
      setForms([]);
      setLetters([]);
      setReports([]);
      setUsers([]);
      setInvites([]);
      setActivityLogs([]);
      return;
    }
    if (!isStaff) {
      setClasses([]);
      setAcademicYears([]);
      setStudents([]);
      setServices([]);
      setCases([]);
      setFollowups([]);
      setHistory([]);
      setAgendas([]);
      setRpls([]);
      setPrograms([]);
      setAkpdResponses([]);
      setAkpdAnalyses([]);
      setForms([]);
      setLetters([]);
      setReports([]);
      setUsers([]);
      setInvites([]);
      setActivityLogs([]);
      if (firebaseUser.emailVerified) {
        setLoading(true);
        try {
          await refreshCollection('akpdQuestions');
        } finally {
          setLoading(false);
        }
      }
      return;
    }
    setLoading(true);
    setError(null);
    const keys: DataCollectionKey[] = [
      'classes',
      'academicYears',
      'students',
      'services',
      'cases',
      'followups',
      'history',
      'agendas',
      'rpls',
      'programs',
      'akpdQuestions',
      'akpdResponses',
      'akpdAnalyses',
      'forms',
      'letters',
      'reports',
      'users',
      'invites',
      'activityLogs',
    ];
    try {
      await Promise.all(keys.map((k) => refreshCollection(k)));
      setInitialStaffLoaded(true);
    } catch (err) {
      setError(formatFriendlyFirestoreError(err));
    } finally {
      setLoading(false);
    }
  }, [firebaseUser, isStaff, refreshCollection]);

  useEffect(() => {
    if (!authReady) return;
    setInitialStaffLoaded(false);
    refreshAll();
  }, [authReady, firebaseUser?.uid, profile?.role, assignedClass, refreshAll]);

  // One-time initial seed only when Firestore is completely empty.
  // Never overwrite or delete existing saved students/classes on a new browser or cleared cache.
  useEffect(() => {
    if (!authReady || !firebaseUser || !isGuruBK || !initialStaffLoaded || loading) return;
    if (seedingRef.current || isSeedReplaceMarkedCompleted()) return;

    if (students.length > 0 || classes.length > 0) {
      markSeedReplaceCompleted();
      return;
    }

    const missing = countMissingSeedStudents(students);
    const oldSt = countOldStudents(students);
    const oldCls = countOldClasses(classes);
    if (missing === 0 && oldSt === 0 && oldCls === 0) {
      markSeedReplaceCompleted();
      return;
    }

    seedingRef.current = true;
    (async () => {
      try {
        await replaceWithSeedStudents250({
          existingStudents: students,
          existingClasses: classes,
          tahunPelajaran: schoolProfile.tahunPelajaran,
          userName: profile?.nama,
          userRole: role,
        });
        await Promise.all([refreshCollection('classes'), refreshCollection('students')]);
      } catch (err) {
        setError(formatFriendlyFirestoreError(err));
      } finally {
        seedingRef.current = false;
      }
    })();
  }, [
    authReady,
    firebaseUser,
    isGuruBK,
    initialStaffLoaded,
    loading,
    students,
    classes,
    schoolProfile.tahunPelajaran,
    profile?.nama,
    role,
    refreshCollection,
  ]);

  return (
    <DataContext.Provider
      value={{
        loading,
        error,
        classes,
        academicYears,
        students,
        services,
        cases,
        followups,
        history,
        agendas,
        rpls,
        programs,
        akpdQuestions,
        akpdResponses,
        akpdAnalyses,
        forms,
        letters,
        reports,
        users,
        invites,
        activityLogs,
        refreshAll,
        refreshCollection,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
