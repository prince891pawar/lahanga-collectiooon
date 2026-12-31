function svgData(name, colors) {
  const [first, second] = colors
  const safeName = name.replace(/[<>&"']/g, '')
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 760"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${first}"/><stop offset=".55" stop-color="${second}"/><stop offset="1" stop-color="${first}"/></linearGradient><linearGradient id="cloth" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${first}"/><stop offset=".5" stop-color="${second}"/><stop offset="1" stop-color="${first}"/></linearGradient></defs><rect width="600" height="760" fill="url(#bg)"/><circle cx="300" cy="285" r="225" fill="none" stroke="#fff8e7" stroke-opacity=".24"/><circle cx="300" cy="285" r="190" fill="none" stroke="#fff8e7" stroke-opacity=".18"/><path d="M270 178h60l19 95 135 284-184 53-184-53 135-284z" fill="url(#cloth)" stroke="#f1d18c" stroke-width="5"/><path d="M294 195h12l9 390h-30z" fill="#f1d18c" fill-opacity=".6"/><path d="M252 210q48 48 96 0" fill="none" stroke="#f7dfaa" stroke-width="8"/><g fill="#f1d18c"><circle cx="232" cy="340" r="5"/><circle cx="368" cy="340" r="5"/><circle cx="214" cy="394" r="5"/><circle cx="386" cy="394" r="5"/><circle cx="195" cy="448" r="5"/><circle cx="405" cy="448" r="5"/><circle cx="177" cy="502" r="5"/><circle cx="423" cy="502" r="5"/><circle cx="300" cy="306" r="5"/><circle cx="300" cy="361" r="5"/><circle cx="300" cy="416" r="5"/><circle cx="300" cy="471" r="5"/></g><path d="M0 650h600v110H0z" fill="#3a2024" fill-opacity=".3"/><text x="30" y="704" fill="#fff8e7" font-family="Georgia,serif" font-size="20" letter-spacing="3">DEMO IMAGE · ${safeName.toUpperCase()}</text></svg>`
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(markup)}`
}

export default function PlaceholderArt({ name, colors = ['#8b2640', '#d7a65a'], className = '', loading = 'lazy', src }) {
  return <div className={`placeholder-art ${className}`} style={{ '--art-a': colors[0], '--art-b': colors[1] }}>
    <img className="placeholder-image" src={src || svgData(name, colors)} alt={src ? `${name} — product photo` : `${name} — local demonstration image placeholder`} loading={loading} decoding="async" />
    {!src && <span className="art-caption">LOCAL DEMONSTRATION PLACEHOLDER</span>}
  </div>
}
