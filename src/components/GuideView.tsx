import {Coffee} from 'lucide-react';

export function GuideView() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-9 pb-24 md:pb-14 space-y-8">
      <div>
        <h1 className="book-font-fraunces text-3xl sm:text-4xl font-semibold text-[#2F2520] tracking-tight">
          Setup &amp; Deployment Guide
        </h1>
        <p className="mt-1.5 text-sm text-[#6B5B53]">
          Everything saves right in your browser with no sign-in required. Use these steps to enable TMDB movie search or deploy to GitHub Pages.
        </p>
      </div>

      <section className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] p-6 space-y-3">
        <h2 className="book-font-fraunces text-xl font-semibold text-[#2F2520]">
          1. Local Diary Storage
        </h2>
        <p className="text-sm text-[#2F2520]/90 leading-relaxed">
          Your bookshelf, custom book covers, wood finishes, shelf decorations, profile, and uploaded memory photos are saved automatically in your browser’s local storage—no account or sign-in needed.
        </p>
      </section>

      <section className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] p-6 space-y-3">
        <h2 className="book-font-fraunces text-xl font-semibold text-[#2F2520]">
          2. TMDB API Key (Free Movie Search)
        </h2>
        <ol className="list-decimal list-inside space-y-2 text-sm text-[#2F2520]/90 leading-relaxed">
          <li>
            Create a free account at <strong>themoviedb.org</strong> and request a v3 API key under <em>Settings → API</em>.
          </li>
          <li>
            <strong>Node / AI Studio hosting:</strong> add <code className="text-xs bg-[#F2EAE0] px-1.5 py-0.5 rounded">TMDB_API_KEY</code> as a server secret. Reel Diary automatically routes searches through <code className="text-xs bg-[#F2EAE0] px-1.5 py-0.5 rounded">/api/tmdb/search</code> so the key stays private.
          </li>
          <li>
            <strong>Static GitHub Pages hosting:</strong> add <code className="text-xs bg-[#F2EAE0] px-1.5 py-0.5 rounded">VITE_TMDB_API_KEY</code> as a GitHub repository Secret so the build workflow enables live client-side search. (Manual entry always works even without a key.)
          </li>
        </ol>
      </section>

      <section className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] p-6 space-y-3">
        <h2 className="book-font-fraunces text-xl font-semibold text-[#2F2520]">
          3. Deploy to GitHub Pages
        </h2>
        <ol className="list-decimal list-inside space-y-2 text-sm text-[#2F2520]/90 leading-relaxed">
          <li>Push this repository to GitHub (branch <code className="text-xs bg-[#F2EAE0] px-1.5 py-0.5 rounded">main</code>).</li>
          <li>
            In GitHub, go to <strong>Settings → Pages</strong> and set <strong>Source</strong> to <em>GitHub Actions</em>.
          </li>
          <li>
            The included <code className="text-xs bg-[#F2EAE0] px-1.5 py-0.5 rounded">.github/workflows/deploy.yml</code> automatically builds <code className="text-xs bg-[#F2EAE0] px-1.5 py-0.5 rounded">dist/</code> with the right <code className="text-xs bg-[#F2EAE0] px-1.5 py-0.5 rounded">VITE_BASE_PATH</code> and publishes your site on every push.
          </li>
        </ol>
      </section>

      <section className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="book-font-fraunces text-xl font-semibold text-[#2F2520]">
            Support Reel Diary
          </h2>
          <p className="text-sm text-[#6B5B53]">
            Enjoying your movie bookshelf? You can support the creator with a warm cup of coffee.
          </p>
        </div>
        <a
          href="https://buymeacoffee.com/sancodev"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] rounded-xl bg-[#F2D16B] hover:bg-[#E7C254] text-[#2F2520] border border-[#D4B04B] text-sm font-medium shadow-xs transition-colors whitespace-nowrap shrink-0"
        >
          <Coffee className="w-4 h-4 shrink-0" />
          <span>Buy me a coffee</span>
        </a>
      </section>

      <p className="text-xs text-[#6B5B53]">
        Full copy-paste snippets and CLI commands are also included in <code className="bg-[#F2EAE0] px-1.5 py-0.5 rounded">README.md</code> at the project root.
      </p>
    </div>
  );
}
