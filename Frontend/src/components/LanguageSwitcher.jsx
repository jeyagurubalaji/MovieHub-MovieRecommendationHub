import { useEffect } from 'react'
import { useAccessibility } from '../context/AccessibilityContext.jsx'
import { LANGUAGES } from '../data/languages'

const SCRIPT_ID = 'google-translate-script'

function clearGoogleTranslateCookies() {
  document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
  if (window.location.hostname.includes('.')) {
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname};`
  }
}

function setGoogleTranslateCookies(code) {
  const cookieVal = `/en/${code}`
  document.cookie = `googtrans=${cookieVal}; path=/;`
  if (window.location.hostname.includes('.')) {
    document.cookie = `googtrans=${cookieVal}; path=/; domain=${window.location.hostname};`
  }
}

function applyLanguageInWidget(code) {
  const googleSelect = document.querySelector('#google_translate_element select')
  if (googleSelect) {
    googleSelect.value = code
    googleSelect.dispatchEvent(new Event('change'))
    return true
  }
  return false
}

function loadGoogleTranslateAndApply(code) {
  setGoogleTranslateCookies(code)

  if (applyLanguageInWidget(code)) {
    return
  }

  window.googleTranslateElementInit = () => {
    if (window.google?.translate?.TranslateElement) {
      new window.google.translate.TranslateElement(
        {
          pageLanguage: 'en',
          autoDisplay: false,
        },
        'google_translate_element'
      )
      setTimeout(() => {
        if (!applyLanguageInWidget(code)) {
          window.location.reload()
        }
      }, 150)
    }
  }

  const existingScript = document.getElementById(SCRIPT_ID)
  if (!existingScript) {
    const script = document.createElement('script')
    script.id = SCRIPT_ID
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
    script.async = true
    script.onerror = () => {
      window.location.reload()
    }
    document.body.appendChild(script)
  }
}

export default function LanguageSwitcher() {
  const { language, setLanguage } = useAccessibility()

  useEffect(() => {
    if (language && language !== 'en') {
      loadGoogleTranslateAndApply(language)
    }
  }, [])

  const handleChange = (e) => {
    const code = e.target.value
    setLanguage(code)

    if (code === 'en') {
      clearGoogleTranslateCookies()
      if (document.getElementById(SCRIPT_ID)) {
        window.location.reload()
      }
      return
    }

    loadGoogleTranslateAndApply(code)
  }

  return (
    <select
      value={language}
      onChange={handleChange}
      aria-label="Select language"
      data-no-translate
      className="notranslate icon-btn"
      style={{
        width: 'auto',
        maxWidth: 160,
        borderRadius: 'var(--radius-sm)',
        padding: '0 8px',
        fontSize: 13,
        background: 'var(--surface)',
      }}
    >
      {LANGUAGES.map((l) => (
        <option key={l.code} value={l.code}>
          {l.name}
        </option>
      ))}
    </select>
  )
}