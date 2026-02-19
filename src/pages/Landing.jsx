import { Link } from 'react-router-dom';

const Landing = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center p-4">
      <div className="backdrop-blur-lg bg-white/20 border border-white/30 rounded-2xl shadow-xl p-12 max-w-md w-full text-center">
        <div className="mb-8">
          <div className="w-20 h-20 mx-auto mb-6 bg-white/30 rounded-full flex items-center justify-center">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">KodBank</h1>
          <p className="text-white/80 text-lg">Secure Banking, Simplified</p>
        </div>
        
        <div className="space-y-4">
          <Link
            to="/signup"
            className="block w-full py-3 px-6 bg-white text-indigo-600 font-semibold rounded-xl hover:bg-white/90 transition-all duration-200 shadow-lg"
          >
            Sign Up
          </Link>
          <Link
            to="/login"
            className="block w-full py-3 px-6 bg-white/20 text-white font-semibold rounded-xl hover:bg-white/30 transition-all duration-200 border border-white/30"
          >
            Sign In
          </Link>
        </div>
        
        <p className="mt-8 text-white/60 text-sm">
          Your money, your control. Bank with confidence.
        </p>
      </div>
    </div>
  );
};

export default Landing;
