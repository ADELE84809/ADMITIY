import { useId, useRef, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Download, Printer, ExternalLink } from 'lucide-react'
import signature from '@fontsource/great-vibes/files/great-vibes-latin-400-normal.woff2?inline'
import display from '@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2?inline'
import { site } from '../lib/seo'

export type Receipt = { id: string; name: string; issued: string }

export function NightSky({ prefix }: { prefix: string }) {
  const colors = ['#696cff', '#c565fd', '#4adfff']
  return (
    <>
      <defs>
        <radialGradient id={prefix + 'sky'} cx="85%" cy="65%" r="78%">
          <stop stopColor="#323680" />
          <stop offset=".52" stopColor="#171448" />
          <stop offset="1" stopColor="#080c29" />
        </radialGradient>
        <linearGradient id={prefix + 'ink'} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#61f5ff" />
          <stop offset=".48" stopColor="#bdacff" />
          <stop offset="1" stopColor="#ff91db" />
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill={'url(#' + prefix + 'sky)'} />
      {Array.from({ length: 138 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 263) % 1196}
          cy={(i * i * 47) % 798}
          r={i % 5 === 0 ? 1.6 : 0.8}
          opacity={0.16 + (i % 4) / 10}
          fill="white"
        />
      ))}
      {[0, 1].map((side) => (
        <g key={side} transform={side ? 'translate(1200 0) scale(-1 1)' : ''}>
          {Array.from({ length: 23 }, (_, i) => (
            <path
              key={i}
              d={'M ' + -i * 12 + ' 0 Q 50 ' + (132 + i * 6) + ' ' + (242 + i * 12) + ' -2'}
              fill="none"
              stroke={colors[side]}
              strokeWidth="1.2"
              opacity=".38"
            />
          ))}
          {Array.from({ length: 11 }, (_, i) => {
            const h = ((i * 113 + side * 63) % 128) + 248 - 21 * i,
              x = i * 35 - 10
            return (
              <g
                key={i}
                transform={'translate(' + x + ' ' + (784 - h) + ')'}
                stroke={colors[(i + side) % 3]}
                opacity=".54"
              >
                <path d={'M 0 ' + h + ' V 5 L 29 -4 V ' + h} fill="#090f34" />
                <path d="M 19 -1 V -27 M 21 7 V 32 M 24 7 V 32" />
                {Array.from({ length: Math.max(1, Math.floor(h / 13) - 1) }, (_, j) => (
                  <path key={j} opacity=".48" d={'M 5 ' + (12 + j * 13) + ' h ' + (j % 3 ? 9 : 17)} />
                ))}
              </g>
            )
          })}
        </g>
      ))}
      <rect x="0" y="669" width="1200" height="131" fill="#090e2c" />
      {Array.from({ length: 36 }, (_, i) => (
        <path key={i} d={'M 600 600 L ' + (i * 100 - 1200) + ' 800'} stroke="#7174ef" opacity=".25" />
      ))}
      {[669, 673, 681, 696, 722, 762].map((y) => (
        <path key={y} d={'M0 ' + y + 'H1200'} stroke="#937fee" opacity=".42" />
      ))}
    </>
  )
}

export default function VibeCertificate({ receipt, name }: { receipt?: Receipt; name: string }) {
  const prefix = 'art' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const ref = useRef<SVGSVGElement>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const url = site + '/certificate/' + receipt?.id
  const ink = 'url(#' + prefix + 'ink)'
  const printed = receipt?.name || name.trim() || 'Your name'
  async function download() {
    if (!receipt || !ref.current) return
    setBusy(true)
    setFailed(false)
    try {
      const svg = ref.current.cloneNode(true) as SVGSVGElement
      svg.setAttribute('width', '2400')
      svg.setAttribute('height', '1600')
      const img = new Image()
      img.src =
        'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg))
      await img.decode()
      const canvas = document.createElement('canvas')
      canvas.width = 2400
      canvas.height = 1600
      canvas.getContext('2d')!.drawImage(img, 0, 0)
      const link = document.createElement('a')
      link.href = canvas.toDataURL('image/png')
      link.download = 'VibeX-26-' + receipt.id + '.png'
      link.click()
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div>
      <div className="vibex-print rounded-xl overflow-hidden shadow-xl">
        <svg
          viewBox="0 0 1200 800"
          ref={ref}
          role="img"
          aria-label={
            'VibeX Codes ’26 certificate of participation for ' + printed + (receipt ? '' : ' · preview')
          }
          width="100%"
          xmlns="http://www.w3.org/2000/svg"
        >
          <style>
            {'@font-face{font-family:VibeSign;src:url(' +
              signature +
              ')}@font-face{font-family:VibeHead;src:url(' +
              display +
              ');font-weight:700}'}
          </style>
          <NightSky prefix={prefix} />
          <rect x="22" y="22" width="1156" height="756" fill="none" stroke={ink} strokeWidth="2" />
          <rect x="30" y="30" width="1140" height="740" fill="none" stroke="#aea0ff" opacity=".4" />
          <g textAnchor="middle" fontFamily="Arial,sans-serif" fill="white">
            <g fontFamily="VibeHead,Arial" fontWeight="700">
              <path
                d="M526 82l18-23 19 23m-27-9 11 9"
                stroke={ink}
                strokeWidth="9"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <text x="632" y="83" fontSize="30">
                Admitiy
              </text>
              <text x="600" y="181" fontSize="82" letterSpacing="-4" fill={ink}>
                VibeX Codes ’26
              </text>
            </g>
            <text x="600" y="238" fontSize="21" letterSpacing="6" fill="#ede8ff">
              CERTIFICATE OF PARTICIPATION
            </text>
            <path d="M 378 276 H 578 M 622 276 H 822 M 592 276 l8 -8 8 8 -8 8Z" fill="#96e6ff" stroke={ink} />
            <text x="600" y="332" fontSize="25" fill="#c8cef5">
              Presented to
            </text>
            <text
              x="600"
              y="426"
              fontFamily="Georgia,serif"
              fontSize={Math.min(80, Math.floor(1450 / Array.from(printed).length))}
              {...(Array.from(printed).length > 16
                ? { textLength: 820, lengthAdjust: 'spacingAndGlyphs' as const }
                : {})}
            >
              {printed}
            </text>
            <text x="600" y="491" fontSize="24" fill="#e2e7ff">
              for participating in Admitiy’s online hackathon
            </text>
            <text x="600" y="532" fontSize="24" fill="#e2e7ff">
              on 16 November 2026.
            </text>
            <text
              x="600"
              y="610"
              fontSize="64"
              fontFamily="VibeSign,cursive"
              transform="rotate(-6 600 610)"
              fill="#a9fbff"
            >
              Vidansh
            </text>
            <path d="M 481 628 Q 564 609 713 617 Q 716 624 652 631" fill="none" stroke="#a9fbff" strokeWidth="2" />
            <text x="600" y="655" fontSize="15" letterSpacing="3">
              VIDANSH · ORGANISER
            </text>
            <rect x="268" y="691" width="664" height="63" rx="12" fill="#090e2c" />
            {receipt ? (
              <>
                <text x="600" y="715" fontSize="15" letterSpacing="3" fill="#babffe">
                  VERIFY AT ADMITIY.COM
                </text>
                <text x="600" y="741" fontSize="19" fontFamily="monospace">
                  {receipt.id}
                </text>
                <g transform="translate(1024 622)">
                  <QRCodeSVG value={url} size={134} marginSize={4} />
                </g>
              </>
            ) : (
              <text x="600" y="733" fill="#e8d6ff" fontSize="26" letterSpacing="5">
                PREVIEW · UNISSUED
              </text>
            )}
          </g>
        </svg>
      </div>
      {receipt && (
        <div className="flex flex-wrap items-center gap-3 mt-6 text-sm">
          <button onClick={download} disabled={busy} className="btn-primary flex gap-2 items-center">
            <Download size={18} />
            Download PNG
          </button>
          <button onClick={() => window.print()} className="btn-secondary flex gap-2 items-center">
            <Printer size={18} />
            Print / Save PDF
          </button>
          <a href={url} className="text-blue-700 flex gap-1 items-center">
            Verification link <ExternalLink size={15} />
          </a>
          {failed && <p role="alert">Couldn’t export the image. Use Print / Save PDF instead.</p>}
        </div>
      )}
    </div>
  )
}
