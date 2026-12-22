'use client'

import { useState } from 'react'
import { Check, Copy } from './Icons'

/** 复制按钮：优先用 Clipboard API，微信内置浏览器等不支持时回退到 execCommand */
export function CopyButton({
  value,
  label = '复制',
  copiedLabel = '已复制',
  className = '',
}: {
  value: string
  label?: string
  copiedLabel?: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    let ok = false
    try {
      await navigator.clipboard.writeText(value)
      ok = true
    } catch {
      const ta = document.createElement('textarea')
      ta.value = value
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try {
        ok = document.execCommand('copy')
      } catch {
        ok = false
      }
      ta.remove()
    }
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } else {
      window.prompt('请长按复制：', value)
    }
  }

  return (
    <button type="button" onClick={copy} className={className} aria-live="polite">
      {copied ? <Check width={16} height={16} className="pop" /> : <Copy width={16} height={16} />}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  )
}
