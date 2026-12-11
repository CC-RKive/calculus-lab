import { lazy, Suspense } from 'react'
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { ErrorBoundary } from '../components/layout/ErrorBoundary'
import { StoreProvider } from './store'
import { Layout } from '../components/layout/Layout'
import { Home } from '../pages/Home'

// 除首頁外的頁面皆延遲載入，加快首屏速度
const p = <T extends Record<string, React.ComponentType>>(loader: () => Promise<T>, name: keyof T) =>
  lazy(() => loader().then((m) => ({ default: m[name] as React.ComponentType })))

const Dashboard = p(() => import('../pages/Dashboard'), 'Dashboard')
const Roadmap = p(() => import('../pages/Roadmap'), 'Roadmap')
const Diagnostic = p(() => import('../pages/Diagnostic'), 'Diagnostic')
const Courses = p(() => import('../pages/Courses'), 'Courses')
const ModulePage = p(() => import('../pages/ModulePage'), 'ModulePage')
const LessonPage = p(() => import('../pages/LessonPage'), 'LessonPage')
const Playground = p(() => import('../pages/Playground'), 'Playground')
const LabPage = p(() => import('../pages/LabPage'), 'LabPage')
const Practice = p(() => import('../pages/Practice'), 'Practice')
const Mistakes = p(() => import('../pages/Mistakes'), 'Mistakes')
const Review = p(() => import('../pages/Review'), 'Review')
const Resources = p(() => import('../pages/Resources'), 'Resources')
const Tutor = p(() => import('../pages/Tutor'), 'Tutor')
const Settings = p(() => import('../pages/Settings'), 'Settings')
const About = p(() => import('../pages/About'), 'About')
const Planned = p(() => import('../pages/Planned'), 'Planned')
const NotFound = p(() => import('../pages/Planned'), 'NotFound')

function Loading() {
  return <div className="py-20 text-center muted" role="status">載入中…</div>
}

function Guarded({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation()
  return <ErrorBoundary resetKey={pathname}>{children}</ErrorBoundary>
}

export function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Layout>
          <Guarded>
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/roadmap" element={<Roadmap />} />
              <Route path="/diagnostic" element={<Diagnostic />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/courses/:module" element={<ModulePage />} />
              <Route path="/lesson/:id" element={<LessonPage />} />
              <Route path="/playground" element={<Playground />} />
              <Route path="/playground/:id" element={<LabPage />} />
              <Route path="/practice" element={<Practice />} />
              <Route path="/mistakes" element={<Mistakes />} />
              <Route path="/review" element={<Review />} />
              <Route path="/resources" element={<Resources />} />
              <Route path="/tutor" element={<Tutor />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/about" element={<About />} />
              <Route path="/exam" element={<Planned />} />
              <Route path="/formula" element={<Planned />} />
              <Route path="/python" element={<Planned />} />
              <Route path="/applications" element={<Planned />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          </Guarded>
        </Layout>
      </HashRouter>
    </StoreProvider>
  )
}
