import "./EventViewer.css";

function EventViewer({ occurrence }) {
  if (!occurrence) {
    return <section className="event-viewer" aria-label="事件预览区域" />;
  }

  return (
    <section className="event-viewer" aria-label={`${occurrence.name} 预览区域`}>
      <div className="event-stage">
        <div className="event-media-frame">
          <img src={occurrence.image} alt={occurrence.name} />
        </div>
      </div>
    </section>
  );
}

export default EventViewer;
