import { Link } from 'react-router-dom';
import { ArrowRight, Users, Briefcase } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-white dark:bg-black">
      {/* Hero Section */}
      <div className="container mx-auto px-6 py-20">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-semibold mb-6 leading-tight">
            Connect Creators<br />
            <span className="text-neutral-500">with Businesses</span>
          </h1>
          <p className="text-lg text-neutral-500 mb-12 max-w-2xl mx-auto">
            Ekoo Pocket is where creators find meaningful collaborations and businesses discover authentic talent. 
            Simple, clean, focused.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/signup?type=creator"
              className="inline-flex items-center justify-center px-8 py-3 bg-accent-500 dark:bg-accent-300 text-white dark:text-black rounded-natural font-medium hover:opacity-90 transition-opacity"
            >
              Join as Creator
              <ArrowRight className="ml-2 w-5 h-5 stroke-[1.5px]" />
            </Link>
            <Link
              to="/signup?type=business"
              className="inline-flex items-center justify-center px-8 py-3 border-2 border-neutral-300 dark:border-neutral-700 rounded-natural font-medium hover:border-black dark:hover:border-white transition-colors"
            >
              Join as Business
              <ArrowRight className="ml-2 w-5 h-5 stroke-[1.5px]" />
            </Link>
          </div>

          <div className="mt-8">
            <Link
              to="/signin"
              className="text-sm text-neutral-500 hover:text-black dark:hover:text-white underline"
            >
              Already have an account? Sign in
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-6 py-20 border-t border-neutral-200 dark:border-neutral-700">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-16">
          {/* For Creators */}
          <div className="space-y-6">
            <div className="w-12 h-12 rounded-natural border border-neutral-300 dark:border-neutral-700 flex items-center justify-center">
              <Users className="w-6 h-6 stroke-[1.5px]" />
            </div>
            <h2 className="text-2xl font-semibold">For Creators</h2>
            <ul className="space-y-3 text-neutral-600 dark:text-neutral-400">
              <li className="flex items-start">
                <span className="mr-3 mt-1">—</span>
                <span>Browse open collaboration opportunities</span>
              </li>
              <li className="flex items-start">
                <span className="mr-3 mt-1">—</span>
                <span>Direct messaging with businesses</span>
              </li>
              <li className="flex items-start">
                <span className="mr-3 mt-1">—</span>
                <span>Share your work and build your portfolio</span>
              </li>
              <li className="flex items-start">
                <span className="mr-3 mt-1">—</span>
                <span>Get paid for authentic collaborations</span>
              </li>
            </ul>
          </div>

          {/* For Businesses */}
          <div className="space-y-6">
            <div className="w-12 h-12 rounded-natural border border-neutral-300 dark:border-neutral-700 flex items-center justify-center">
              <Briefcase className="w-6 h-6 stroke-[1.5px]" />
            </div>
            <h2 className="text-2xl font-semibold">For Businesses</h2>
            <ul className="space-y-3 text-neutral-600 dark:text-neutral-400">
              <li className="flex items-start">
                <span className="mr-3 mt-1">—</span>
                <span>Post collaboration deals with clear budgets</span>
              </li>
              <li className="flex items-start">
                <span className="mr-3 mt-1">—</span>
                <span>Find creators that match your brand</span>
              </li>
              <li className="flex items-start">
                <span className="mr-3 mt-1">—</span>
                <span>Manage projects in one place</span>
              </li>
              <li className="flex items-start">
                <span className="mr-3 mt-1">—</span>
                <span>Review and approve work seamlessly</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
