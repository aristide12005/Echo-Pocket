import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Loader2, ArrowRight, ArrowLeft } from 'lucide-react';

export default function SignIn() {
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentStep === 1 && email) {
      setCurrentStep(2);
      setError('');
    }
  };

  const handlePrevStep = () => {
    setCurrentStep(1);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signIn(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center px-6 overflow-hidden">
      <div className="w-full max-w-4xl">
        <div className="mb-8">
          <Link to="/" className="text-sm text-neutral-500 hover:text-black dark:hover:text-white">
            ← Back
          </Link>
        </div>

        <div className="mb-12">
          <h1 className="text-4xl font-semibold mb-2">Sign In</h1>
          <p className="text-neutral-500">Welcome back to Ekoo Pocket</p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center mb-12">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center justify-center w-10 h-10 rounded-natural border-2 transition-all ${
              currentStep === 1 
                ? 'border-accent-500 dark:border-accent-300 bg-accent-500 dark:bg-accent-300 text-white dark:text-black' 
                : 'border-neutral-300 dark:border-neutral-700 text-neutral-500'
            }`}>
              1
            </div>
            <div className={`h-px w-16 transition-colors ${
              currentStep === 2 
                ? 'bg-accent-500 dark:bg-accent-300' 
                : 'bg-neutral-300 dark:bg-neutral-700'
            }`}></div>
            <div className={`flex items-center justify-center w-10 h-10 rounded-natural border-2 transition-all ${
              currentStep === 2 
                ? 'border-accent-500 dark:border-accent-300 bg-accent-500 dark:bg-accent-300 text-white dark:text-black' 
                : 'border-neutral-300 dark:border-neutral-700 text-neutral-500'
            }`}>
              2
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 border border-semantic-error text-semantic-error rounded-natural max-w-2xl mx-auto">
            {error}
          </div>
        )}

        {/* Steps Container - Horizontal Layout */}
        <div className="relative" style={{ height: '300px' }}>
          <div className="absolute inset-0 flex transition-transform duration-350 ease-natural" style={{ transform: `translateX(-${(currentStep - 1) * 100}%)` }}>
            
            {/* Step 1: Email */}
            <div className="w-full flex-shrink-0 flex items-center justify-center px-4">
              <div className="w-full max-w-md">
                <h2 className="text-2xl font-medium mb-8 text-center">Enter your email</h2>
                <form onSubmit={handleNextStep}>
                  <div>
                    <label className="block text-sm mb-2 text-neutral-600 dark:text-neutral-400">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoFocus
                      className="w-full bg-transparent border-b-2 border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none py-3 text-lg transition-colors"
                      placeholder="your@email.com"
                    />
                  </div>
                  <div className="mt-8 flex justify-end">
                    <button
                      type="submit"
                      className="px-8 py-3 bg-accent-500 dark:bg-accent-300 text-white dark:text-black rounded-natural font-medium hover:opacity-90 transition-opacity flex items-center space-x-2"
                    >
                      <span>Next</span>
                      <ArrowRight className="w-5 h-5 stroke-[2px]" />
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Step 2: Password */}
            <div className="w-full flex-shrink-0 flex items-center justify-center px-4">
              <div className="w-full max-w-md">
                <h2 className="text-2xl font-medium mb-8 text-center">Enter your password</h2>
                <form onSubmit={handleSubmit}>
                  <div>
                    <label className="block text-sm mb-2 text-neutral-600 dark:text-neutral-400">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoFocus={currentStep === 2}
                      className="w-full bg-transparent border-b-2 border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none py-3 text-lg transition-colors"
                      placeholder="Enter password"
                    />
                  </div>
                  <div className="mt-8 flex justify-between">
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      className="px-6 py-3 border-2 border-neutral-300 dark:border-neutral-700 rounded-natural font-medium hover:border-black dark:hover:border-white transition-colors flex items-center space-x-2"
                    >
                      <ArrowLeft className="w-5 h-5 stroke-[2px]" />
                      <span>Back</span>
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-8 py-3 bg-accent-500 dark:bg-accent-300 text-white dark:text-black rounded-natural font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>Signing in...</span>
                        </>
                      ) : (
                        <>
                          <span>Sign In</span>
                          <ArrowRight className="w-5 h-5 stroke-[2px]" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>

          </div>
        </div>

        <div className="mt-12 text-center">
          <Link to="/signup" className="text-sm text-neutral-500 hover:text-black dark:hover:text-white underline">
            Don't have an account? Sign up
          </Link>
        </div>
      </div>
    </div>
  );
}
