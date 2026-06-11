import { useNavigate } from 'react-router-dom'

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Nav */}
      <nav className="px-8 py-5 flex items-center justify-between border-b border-gray-800/50">
        <span className="text-white font-bold text-lg tracking-tight">
          Lumina
        </span>
        <button
          onClick={() => navigate('/upload')}
          className="text-sm text-gray-400 hover:text-white transition-colors"
        >
          Get Started →
        </button>
      </nav>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center gap-8">
        {/* Badge */}
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-1.5">
          <span className="text-blue-400 text-xs font-medium tracking-wide">
            Autonomous Data Analysis
          </span>
        </div>

        {/* Heading */}
        <div className="flex flex-col gap-4 max-w-2xl">
          <h1 className="text-5xl font-bold text-white leading-tight tracking-tight">
            Understand your data
            <br />
            <span className="text-blue-400">in seconds</span>
          </h1>
          <p className="text-gray-400 text-lg leading-relaxed">
            Upload any CSV or Excel file and get instant AI-powered insights,
            visualizations, and answers, no coding required.
          </p>
        </div>

        {/* CTA */}
        <button
          onClick={() => navigate('/upload')}
          className="bg-blue-600 hover:bg-blue-500 transition-colors text-white font-semibold px-8 py-3.5 rounded-xl text-sm"
        >
          Start Analysing
        </button>

        {/* Feature Pills */}
        <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
          {[
            '📊 Automatic profiling',
            '🤖 AI insights',
            '💬 Natural language chat',
            '📈 Smart visualizations',
            '🔒 Privacy-first',
          ].map((feature) => (
            <span
              key={feature}
              className="bg-gray-900 border border-gray-700 rounded-full px-4 py-1.5 text-gray-400 text-xs"
            >
              {feature}
            </span>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="px-8 py-5 border-t border-gray-800/50 text-center">
        <span className="text-gray-600 text-xs">
          Built with FastAPI · React · Gemini 2.5 Flash
        </span>
      </div>
    </div>
  )
}