import { Link } from 'react-router-dom'
import { Shield, Bell, Camera, Users, BarChart3, Clock, CheckCircle, Zap } from 'lucide-react'

const features = [
  {
    icon: Bell,
    title: 'Smart Reminders',
    description: 'Browser notifications that keep you accountable for every task.',
  },
  {
    icon: Camera,
    title: 'AI Verification',
    description: 'Upload proof images verified by Google Gemini AI to confirm completion.',
  },
  {
    icon: Users,
    title: 'Trusted Contacts',
    description: 'Automatically notify a trusted contact when a task is missed.',
  },
  {
    icon: BarChart3,
    title: 'Progress Tracking',
    description: 'Visual analytics of your daily, weekly, and monthly completion rates.',
  },
  {
    icon: Clock,
    title: 'Streak Tracking',
    description: 'Build and maintain streaks to form lasting habits.',
  },
  {
    icon: CheckCircle,
    title: 'Task Categories',
    description: 'Organize tasks by medicine, water, study, workout, office, and personal.',
  },
]

const steps = [
  {
    step: '01',
    title: 'Create a Task',
    description: 'Set your task with a title, category, priority, and reminder time.',
  },
  {
    step: '02',
    title: 'Get Reminded',
    description: 'Receive a browser notification at the scheduled time.',
  },
  {
    step: '03',
    title: 'Upload Proof',
    description: 'Capture or upload an image as proof of completion.',
  },
  {
    step: '04',
    title: 'AI Verification',
    description: 'Gemini AI verifies your image and marks the task complete.',
  },
]

const benefits = [
  {
    icon: Zap,
    title: 'Never Miss Tasks',
    description: 'Accountability system ensures you complete what you start.',
  },
  {
    icon: Shield,
    title: 'Build Better Habits',
    description: 'Streak tracking motivates you to maintain consistency.',
  },
]

export function Landing() {
  return (
    <>
      <section className="relative overflow-hidden px-4 py-20 sm:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 to-white dark:from-primary-950 dark:bg-surface-dark" />
        <div className="relative mx-auto max-w-5xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl dark:text-white">
            Never Miss a Task Again with{' '}
            <span className="text-primary-600">AI Accountability</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600 dark:text-gray-400">
            TaskGuard AI combines smart reminders, AI-powered image verification,
            and trusted contact alerts to help you build lasting habits and stay
            accountable.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              to="/register"
              className="rounded-lg bg-primary-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-700"
            >
              Get Started Free
            </Link>
            <Link
              to="/login"
              className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Log In
            </Link>
          </div>
        </div>
      </section>

      <section id="features" className="px-4 py-20">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-center text-3xl font-bold text-gray-900 dark:text-white">
            Powerful Features
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-center text-gray-600 dark:text-gray-400">
            Everything you need to stay accountable and build better habits.
          </p>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl border border-gray-200 p-6 transition-shadow hover:shadow-lg dark:border-gray-800"
              >
                <feature.icon className="h-10 w-10 text-primary-600" />
                <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="bg-gray-50 px-4 py-20 dark:bg-surface-dark-secondary">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-center text-3xl font-bold text-gray-900 dark:text-white">
            How It Works
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-center text-gray-600 dark:text-gray-400">
            Four simple steps to stay on track.
          </p>
          <div className="mt-12 grid gap-8 md:grid-cols-4">
            {steps.map((step) => (
              <div key={step.step} className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 text-xl font-bold text-primary-600 dark:bg-primary-900/30">
                  {step.step}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="benefits" className="px-4 py-20">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-center text-3xl font-bold text-gray-900 dark:text-white">
            Why TaskGuard AI?
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {benefits.map((benefit) => (
              <div
                key={benefit.title}
                className="flex items-start gap-4 rounded-xl border border-gray-200 p-6 dark:border-gray-800"
              >
                <benefit.icon className="h-8 w-8 shrink-0 text-primary-600" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {benefit.title}
                  </h3>
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    {benefit.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-primary-600 px-4 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-white">
            Ready to Take Control of Your Tasks?
          </h2>
          <p className="mt-4 text-lg text-primary-100">
            Join TaskGuard AI and build habits that stick.
          </p>
          <Link
            to="/register"
            className="mt-8 inline-block rounded-lg bg-white px-8 py-3 text-sm font-semibold text-primary-600 transition-colors hover:bg-primary-50"
          >
            Get Started Free
          </Link>
        </div>
      </section>
    </>
  )
}
