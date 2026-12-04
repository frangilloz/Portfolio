const cvUrl = '/CV-Francisco-Gil.pdf'

function CvApp() {
  return (
    <div className="cv">
      <div className="cv-actions">
        <a href={cvUrl} download className="cv-button">
          Descargar PDF
        </a>
        <a
          href={cvUrl}
          target="_blank"
          rel="noreferrer"
          className="cv-button cv-button-ghost"
        >
          Abrir en pestaña nueva
        </a>
      </div>
      <iframe src={cvUrl} title="Currículum de Francisco Gil" className="cv-frame" />
    </div>
  )
}

export default CvApp