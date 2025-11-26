import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Upload, Loader2, ArrowRight, ArrowLeft } from 'lucide-react';

const CATEGORIES = [
  'Fashion & Beauty',
  'Food & Beverage',
  'Tech & Gaming',
  'Fitness & Wellness',
  'Travel & Lifestyle',
  'Education',
  'Entertainment',
  'Business Services',
];

export default function SignUp() {
  const navigate = useNavigate();
  const { signUp } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  // Step 1: Basic credentials
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Step 2: User type and identity
  const [userType, setUserType] = useState<'creator' | 'business'>('creator');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');

  // Step 3: Details
  const [phone, setPhone] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [businessName, setBusinessName] = useState('');
  const [location, setLocation] = useState('');
  const [businessDescription, setBusinessDescription] = useState('');

  // Step 4: Files
  const [portfolioFile, setPortfolioFile] = useState<File | null>(null);
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoUrl, setLogoUrl] = useState('');

  const handleFileUpload = async (file: File, bucketName: string) => {
    setUploading(true);
    try {
      const reader = new FileReader();
      const fileData = await new Promise<string>((resolve) => {
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });

      const { data, error } = await supabase.functions.invoke('file-upload', {
        body: {
          fileData,
          fileName: file.name,
          bucketName,
        },
      });

      if (error) throw error;
      return data.data.publicUrl;
    } finally {
      setUploading(false);
    }
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation for each step
    if (currentStep === 1) {
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters');
        return;
      }
    }

    if (currentStep === 2) {
      if (!fullName || !username) {
        setError('Please fill in all required fields');
        return;
      }
    }

    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Upload files if present
      let uploadedPortfolioUrl = portfolioUrl;
      let uploadedLogoUrl = logoUrl;

      if (portfolioFile) {
        uploadedPortfolioUrl = await handleFileUpload(portfolioFile, 'portfolios');
      }

      if (logoFile) {
        uploadedLogoUrl = await handleFileUpload(logoFile, 'logos');
      }

      const userData: any = {
        user_type: userType,
        username,
        full_name: fullName,
        phone,
        categories,
      };

      if (userType === 'creator') {
        userData.portfolio_url = uploadedPortfolioUrl;
      } else {
        userData.business_name = businessName;
        userData.location = location;
        userData.business_description = businessDescription;
        userData.business_logo_url = uploadedLogoUrl;
      }

      await signUp(email, password, userData);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to sign up');
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (category: string) => {
    setCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black py-8 px-6 overflow-hidden">
      <div className="container mx-auto max-w-5xl">
        <div className="mb-8">
          <Link to="/" className="text-sm text-neutral-500 hover:text-black dark:hover:text-white">
            ← Back
          </Link>
        </div>

        <div className="mb-12">
          <h1 className="text-4xl font-semibold mb-2">Create Account</h1>
          <p className="text-neutral-500">Join Ekoo Pocket as a {userType === 'creator' ? 'Creator' : 'Business'}</p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center mb-12">
          <div className="flex items-center space-x-3">
            {[1, 2, 3, 4].map((step, index) => (
              <div key={step} className="flex items-center">
                <div className={`flex items-center justify-center w-10 h-10 rounded-natural border-2 transition-all ${
                  currentStep === step 
                    ? 'border-accent-500 dark:border-accent-300 bg-accent-500 dark:bg-accent-300 text-white dark:text-black' 
                    : currentStep > step
                    ? 'border-accent-500 dark:border-accent-300 text-accent-500 dark:text-accent-300'
                    : 'border-neutral-300 dark:border-neutral-700 text-neutral-500'
                }`}>
                  {step}
                </div>
                {index < 3 && (
                  <div className={`h-px w-12 transition-colors ${
                    currentStep > step 
                      ? 'bg-accent-500 dark:bg-accent-300' 
                      : 'bg-neutral-300 dark:bg-neutral-700'
                  }`}></div>
                )}
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 border border-semantic-error text-semantic-error rounded-natural max-w-2xl mx-auto">
            {error}
          </div>
        )}

        {/* Steps Container - Horizontal Layout */}
        <div className="relative" style={{ minHeight: '480px' }}>
          <div className="absolute inset-0 flex transition-transform duration-350 ease-natural" style={{ transform: `translateX(-${(currentStep - 1) * 100}%)` }}>
            
            {/* Step 1: Basic Info */}
            <div className="w-full flex-shrink-0 flex items-start justify-center px-4">
              <div className="w-full max-w-lg">
                <h2 className="text-2xl font-medium mb-8 text-center">Basic Information</h2>
                <form onSubmit={handleNextStep} className="space-y-6">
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
                      className="w-full bg-transparent border-b-2 border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none py-2 transition-colors"
                      placeholder="your@email.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2 text-neutral-600 dark:text-neutral-400">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-transparent border-b-2 border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none py-2 transition-colors"
                      placeholder="At least 6 characters"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2 text-neutral-600 dark:text-neutral-400">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-transparent border-b-2 border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none py-2 transition-colors"
                      placeholder="Re-enter password"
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

            {/* Step 2: User Type & Identity */}
            <div className="w-full flex-shrink-0 flex items-start justify-center px-4">
              <div className="w-full max-w-lg">
                <h2 className="text-2xl font-medium mb-8 text-center">Your Identity</h2>
                <form onSubmit={handleNextStep} className="space-y-6">
                  <div>
                    <label className="block text-sm mb-3 text-neutral-600 dark:text-neutral-400">
                      I am a
                    </label>
                    <div className="flex space-x-4">
                      <button
                        type="button"
                        onClick={() => setUserType('creator')}
                        className={`flex-1 py-4 rounded-natural border-2 transition-all ${
                          userType === 'creator'
                            ? 'border-accent-500 dark:border-accent-300 bg-accent-50 dark:bg-accent-950 text-accent-500 dark:text-accent-300'
                            : 'border-neutral-300 dark:border-neutral-700 text-neutral-500'
                        }`}
                      >
                        Creator
                      </button>
                      <button
                        type="button"
                        onClick={() => setUserType('business')}
                        className={`flex-1 py-4 rounded-natural border-2 transition-all ${
                          userType === 'business'
                            ? 'border-accent-500 dark:border-accent-300 bg-accent-50 dark:bg-accent-950 text-accent-500 dark:text-accent-300'
                            : 'border-neutral-300 dark:border-neutral-700 text-neutral-500'
                        }`}
                      >
                        Business
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm mb-2 text-neutral-600 dark:text-neutral-400">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-transparent border-b-2 border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none py-2 transition-colors"
                      placeholder="Your full name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2 text-neutral-600 dark:text-neutral-400">
                      Username
                    </label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full bg-transparent border-b-2 border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none py-2 transition-colors"
                      placeholder="@username"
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
                      className="px-8 py-3 bg-accent-500 dark:bg-accent-300 text-white dark:text-black rounded-natural font-medium hover:opacity-90 transition-opacity flex items-center space-x-2"
                    >
                      <span>Next</span>
                      <ArrowRight className="w-5 h-5 stroke-[2px]" />
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Step 3: Profile Details */}
            <div className="w-full flex-shrink-0 flex items-start justify-center px-4">
              <div className="w-full max-w-lg">
                <h2 className="text-2xl font-medium mb-8 text-center">Profile Details</h2>
                <form onSubmit={handleNextStep} className="space-y-6">
                  <div>
                    <label className="block text-sm mb-2 text-neutral-600 dark:text-neutral-400">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-transparent border-b-2 border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none py-2 transition-colors"
                      placeholder="Optional"
                    />
                  </div>

                  {userType === 'business' && (
                    <>
                      <div>
                        <label className="block text-sm mb-2 text-neutral-600 dark:text-neutral-400">
                          Business Name
                        </label>
                        <input
                          type="text"
                          required
                          value={businessName}
                          onChange={(e) => setBusinessName(e.target.value)}
                          className="w-full bg-transparent border-b-2 border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none py-2 transition-colors"
                          placeholder="Your business name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm mb-2 text-neutral-600 dark:text-neutral-400">
                          Location
                        </label>
                        <input
                          type="text"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          className="w-full bg-transparent border-b-2 border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none py-2 transition-colors"
                          placeholder="City, Country"
                        />
                      </div>
                      <div>
                        <label className="block text-sm mb-2 text-neutral-600 dark:text-neutral-400">
                          Business Description
                        </label>
                        <textarea
                          value={businessDescription}
                          onChange={(e) => setBusinessDescription(e.target.value)}
                          rows={3}
                          className="w-full bg-transparent border border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none p-2 rounded-natural transition-colors resize-none"
                          placeholder="Brief description of your business"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-sm mb-3 text-neutral-600 dark:text-neutral-400">
                      Categories (select all that apply)
                    </label>
                    <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                      {CATEGORIES.map((category) => (
                        <button
                          key={category}
                          type="button"
                          onClick={() => toggleCategory(category)}
                          className={`p-2 text-sm rounded-natural border-2 transition-colors ${
                            categories.includes(category)
                              ? 'border-accent-500 dark:border-accent-300 text-accent-500 dark:text-accent-300'
                              : 'border-neutral-300 dark:border-neutral-700 text-neutral-500'
                          }`}
                        >
                          {category}
                        </button>
                      ))}
                    </div>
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
                      className="px-8 py-3 bg-accent-500 dark:bg-accent-300 text-white dark:text-black rounded-natural font-medium hover:opacity-90 transition-opacity flex items-center space-x-2"
                    >
                      <span>Next</span>
                      <ArrowRight className="w-5 h-5 stroke-[2px]" />
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Step 4: Optional Files */}
            <div className="w-full flex-shrink-0 flex items-start justify-center px-4">
              <div className="w-full max-w-lg">
                <h2 className="text-2xl font-medium mb-8 text-center">
                  {userType === 'creator' ? 'Portfolio' : 'Business Logo'} (Optional)
                </h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {userType === 'creator' ? (
                    <div>
                      <label className="block text-sm mb-3 text-neutral-600 dark:text-neutral-400">
                        Upload Portfolio
                      </label>
                      <div className="border-2 border-dashed border-neutral-300 dark:border-neutral-700 rounded-natural p-8 hover:border-accent-500 dark:hover:border-accent-300 transition-colors">
                        <input
                          type="file"
                          accept=".pdf,image/*"
                          onChange={(e) => setPortfolioFile(e.target.files?.[0] || null)}
                          className="hidden"
                          id="portfolio-upload"
                        />
                        <label
                          htmlFor="portfolio-upload"
                          className="flex flex-col items-center justify-center space-y-3 cursor-pointer"
                        >
                          <Upload className="w-10 h-10 stroke-[1.5px] text-neutral-400" />
                          <span className="text-neutral-500">
                            {portfolioFile ? portfolioFile.name : 'Click to upload portfolio (PDF or image)'}
                          </span>
                        </label>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-sm mb-3 text-neutral-600 dark:text-neutral-400">
                        Upload Business Logo
                      </label>
                      <div className="border-2 border-dashed border-neutral-300 dark:border-neutral-700 rounded-natural p-8 hover:border-accent-500 dark:hover:border-accent-300 transition-colors">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                          className="hidden"
                          id="logo-upload"
                        />
                        <label
                          htmlFor="logo-upload"
                          className="flex flex-col items-center justify-center space-y-3 cursor-pointer"
                        >
                          <Upload className="w-10 h-10 stroke-[1.5px] text-neutral-400" />
                          <span className="text-neutral-500">
                            {logoFile ? logoFile.name : 'Click to upload logo image'}
                          </span>
                        </label>
                      </div>
                    </div>
                  )}

                  <div className="pt-6">
                    <p className="text-sm text-neutral-500 text-center mb-6">
                      You can skip this step and add files later from your profile settings.
                    </p>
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
                      disabled={loading || uploading}
                      className="px-8 py-3 bg-accent-500 dark:bg-accent-300 text-white dark:text-black rounded-natural font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      {loading || uploading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>{uploading ? 'Uploading...' : 'Creating account...'}</span>
                        </>
                      ) : (
                        <>
                          <span>Create Account</span>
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
          <Link to="/signin" className="text-sm text-neutral-500 hover:text-black dark:hover:text-white underline">
            Already have an account? Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
