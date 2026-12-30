import { useId, useRef, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Download, Printer, ExternalLink } from 'lucide-react'
import roman from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2?inline'
import italic from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-italic.woff2?inline'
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

// Original lettering. Paths keep the organiser mark identical in print and PNG exports.
function VedanshSignature() {
  return (
    <g role="img" aria-label="Vedansh" transform="translate(127 528) rotate(-5 160 55) scale(.98)" fill="#193d70">
      <g fill="none" stroke="#193d70" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M 9 53 C -7 33 50 -1 52 23 C 53 36 34 92 45 90 C 57 89 105 -4 124 4 C 134 9 95 56 75 67 C 65 72 68 58 92 55" />
        <path
          d="M 73 74 C 90 72 104 54 93 55 C 82 56 67 89 99 69 L 115 56
    C 106 48 89 85 108 73 C 126 61 158 11 149 12 C 140 12 106 85 124 73 L 145 58
    C 139 46 116 87 137 72 Q 146 65 151 55 C 145 66 138 83 155 68
    Q 166 58 168 54 L 156 76 C 169 62 189 42 179 61 C 165 87 189 66 201 55
    C 218 40 192 52 197 63 C 205 82 176 78 192 70
    C 211 62 244 16 237 14 C 231 12 208 62 202 75 C 215 60 236 39 225 61
    C 213 87 249 56 267 59 C 278 60 265 68 247 70"
        />
        <path d="M 56 97 C 109 80 222 80 304 77 C 251 78 190 87 147 95" />
      </g>
      <path
        d="M51 16 C58 25 39 81 46 90 C31 96 51 30 51 16
    M52 84 C68 59 99 8 122 4 C100 14 75 58 52 84
    M92 55 C84 60 75 79 91 73 C73 82 78 62 92 55
    M115 55 C109 57 96 79 109 72 C92 85 102 56 115 55
    M149 12 C140 16 107 86 126 72 C114 78 142 20 149 12
    M144 55 C132 57 119 85 138 71 C125 77 140 57 144 55
    M151 55 C143 62 134 85 153 70 C141 77 153 59 151 55
    M168 54 L155 76 L160 73 Z M180 54 C181 57 161 85 185 68 C171 77 187 55 180 54
    M200 52 C184 60 212 69 192 76 C216 72 189 59 200 52
    M237 14 C228 20 207 59 201 77 L206 72 C214 53 230 21 237 14
    M226 54 C225 59 208 81 236 68 C219 73 232 55 226 54
    M54 98 C110 78 219 78 305 77 C219 81 121 82 54 98"
      />
    </g>
  )
}

function Emblem({ prefix }: { prefix: string }) {
  const metal = 'url(#' + prefix + 'foil)'
  return (
    <g transform="translate(600 601)" textAnchor="middle" aria-hidden="true">
      <circle r="76" fill="#f3e6c1" stroke={metal} strokeWidth="2" />
      <g fill="none" stroke={metal} strokeWidth=".85">
        {Array.from({ length: 48 }, (_, i) => (
          <ellipse key={i} rx="20" ry="81" transform={'rotate(' + i * 3.75 + ')'} />
        ))}
      </g>
      <circle r="65" fill="#122b46" stroke="#ffefbc" strokeWidth="2" />
      <circle r="59" fill="none" stroke="#d7b86d" strokeWidth="1.5" strokeDasharray="1 3" />
      <circle r="54" fill="none" stroke="#c9aa69" strokeWidth=".8" />
      <g fill="#ffe8ad">
        <text y="-26" fontSize="10" letterSpacing="2.5" x="1.25">
          ADMITIY
        </text>
        <text y="15" x="-2" fontFamily="Diploma,Georgia,serif" fontWeight="600" fontSize="51" letterSpacing="-4">
          VX
        </text>
        <path d="M-29 24H29" stroke="#dbbe7c" />
        <text y="39" fontSize="10" letterSpacing="2" x="1">
          2026
        </text>
      </g>
    </g>
  )
}

export default function VibeCertificate({ receipt, name }: { receipt?: Receipt; name: string }) {
  const prefix = 'art' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const ref = useRef<SVGSVGElement>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const url = site + '/certificate/' + receipt?.id
  const foil = 'url(#' + prefix + 'foil)'
  const issued =
    receipt &&
    new Date(receipt.issued).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    })
  const printed = receipt?.name || name.trim() || 'Your name'
  const length = Array.from(printed).length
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
            {'@font-face{font-family:Diploma;src:url(' +
              roman +
              ');font-weight:600}@font-face{font-family:Diploma;src:url(' +
              italic +
              ');font-style:italic;font-weight:600}@font-face{font-family:VibeHead;src:url(' +
              display +
              ');font-weight:700}'}
          </style>
          <defs>
            <linearGradient id={prefix + 'foil'} x1="0" y1="0" x2="1" y2=".65">
              <stop stopColor="#8a6422" />
              <stop offset=".28" stopColor="#d2b36e" />
              <stop offset=".5" stopColor="#9e762e" />
              <stop offset=".72" stopColor="#e1c88a" />
              <stop offset="1" stopColor="#896128" />
            </linearGradient>
            <radialGradient id={prefix + 'paper'} r="70%">
              <stop stopColor="#fffefa" />
              <stop offset="1" stopColor="#faf5e8" />
            </radialGradient>
          </defs>
          <rect width="1200" height="800" fill="#112940" />
          <rect x="13" y="13" width="1174" height="774" fill="none" stroke={foil} strokeWidth="2" />
          <rect x="21" y="21" width="1158" height="758" fill={'url(#' + prefix + 'paper)'} />
          <rect x="38" y="38" width="1124" height="724" fill="none" stroke={foil} strokeWidth="2.2" />
          <path
            d="M 80 46 H1120 Q1120 80 1154 80 V720 Q1120 720 1120 754 H80 Q80 720 46 720 V80 Q80 80 80 46Z"
            fill="none"
            stroke="#bc9b54"
          />
          {[
            '',
            'translate(1200 0) scale(-1 1)',
            'translate(0 800) scale(1 -1)',
            'translate(1200 800) scale(-1 -1)',
          ].map((t) => (
            <g key={t} transform={t}>
              <path
                d="M46 46 Q68 48 65 65 Q48 68 46 46 M73 46 Q75 55 69 61 Q68 52 73 46 M46 73 Q55 75 61 69 Q52 68 46 73"
                fill={foil}
              />
              <g fill="none" stroke="#b4924b" strokeWidth=".7" opacity=".64">
                {Array.from({ length: 10 }, (_, i) => (
                  <path
                    key={i}
                    d={
                      'M 50 ' +
                      (113 + i * 13) +
                      ' Q ' +
                      (49 + i * 6) +
                      ' ' +
                      (49 + i * 6) +
                      ' ' +
                      (113 + i * 13) +
                      ' 50'
                    }
                  />
                ))}
              </g>
            </g>
          ))}
          <g textAnchor="middle" fontFamily="Arial,sans-serif" fill="#142e47">
            <g transform="translate(504 77)">
              <path d="M0 17 29 0 58 17 29 34Z M12 29V42L29 51 46 42V29L29 39Z" fill="#142e47" />
              <circle cx="29" cy="17" r="4" fill="#dfc07b" />
              <text x="129" y="39" fontFamily="VibeHead,Arial" fontSize="36" fontWeight="700" letterSpacing="-1.5">
                Admitiy
              </text>
            </g>
            <path d="M282 103H466M734 103H918" stroke="#be9c53" />
            <path d="M464 103l7 -4 7 4 -7 4Z M722 103l7 -4 7 4 -7 4Z" fill="#a58139" />
            <g fontFamily="Diploma,Georgia,serif" fontWeight="600">
              <text x="600" y="224" fontSize="83" letterSpacing="-1.6">
                Certificate of Participation
              </text>
              <text
                x="600"
                y="290"
                fontFamily="Arial,sans-serif"
                fontSize="16"
                fontWeight="400"
                letterSpacing="4.8"
                fill="#856128"
              >
                THIS CERTIFIES THAT
              </text>
              <text
                x="600"
                y="374"
                fontStyle="italic"
                fontSize={Math.min(82, Math.floor(1580 / length))}
                {...(length > 19 ? { textLength: 838, lengthAdjust: 'spacingAndGlyphs' as const } : {})}
              >
                {printed}
              </text>
              <path d="M180 405H1020" stroke="#c8ac71" strokeWidth="1.3" />
              <text x="600" y="458" fontSize="35">
                participated in <tspan fontStyle="italic">VibeX Codes ’26</tspan>,
              </text>
              <text x="600" y="495" fontSize="27" fill="#364c5d">
                an online hackathon organised by Admitiy.
              </text>
            </g>
            <VedanshSignature />
            <Emblem prefix={prefix} />
            <path d="M134 642H430 M770 642H1066" stroke="#b09357" strokeWidth="1.4" />
            <text x="282" y="667" fontSize="18" fontWeight="600" letterSpacing="2.4">
              VEDANSH
            </text>
            <text x="282" y="689" fontSize="16" fill="#40505e" letterSpacing=".5">
              CEO &amp; Founder of Admitiy
            </text>
            <text
              x={receipt ? 886 : 918}
              y="614"
              fontSize="32"
              fontFamily="Diploma,Georgia,serif"
              fontWeight="600"
            >
              16 November 2026
            </text>
            <text x="918" y="671" fontSize="16" letterSpacing="2.2">
              EVENT DATE
            </text>
            {receipt ? (
              <>
                <text x="600" y="723" fontSize="15" fill="#40505e" letterSpacing=".35">
                  Issued {issued} · Verify at admitiy.com/certificate/{receipt.id}
                </text>
                <g transform="translate(1031 532)">
                  <QRCodeSVG value={url} size={99} marginSize={4} fgColor="#10243c" bgColor="#fcf8ee" />
                </g>
              </>
            ) : (
              <text x="600" y="726" fontSize="15" letterSpacing="3.2" fill="#796339">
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
