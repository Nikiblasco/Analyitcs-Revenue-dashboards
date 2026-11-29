import {
  BedDouble,
  CalendarCheck,
  CalendarX,
  CircleDollarSign,
  Gauge,
} from "lucide-react";

export default function TomorrowsOutlook() {
  return (
    <section className="outlook-card">
      <div className="outlook-header">
        <div>
          <span className="module-label">Forecast</span>
          <h3>Tomorrow&apos;s Outlook</h3>
        </div>

        <div className="forecast-confidence">
          <Gauge size={16} />
          <span>92% confidence</span>
        </div>
      </div>

      <div className="outlook-forecast">
        <span>Revenue Forecast</span>
        <strong>₦1.82M</strong>
        <p>Projected from current reservations and recent performance.</p>
      </div>

      <div className="outlook-metrics">
        <div className="outlook-metric">
          <BedDouble size={18} />
          <span>Expected Occupancy</span>
          <strong>96%</strong>
        </div>

        <div className="outlook-metric">
          <CalendarCheck size={18} />
          <span>Expected Arrivals</span>
          <strong>18</strong>
        </div>

        <div className="outlook-metric">
          <CalendarX size={18} />
          <span>Expected Departures</span>
          <strong>12</strong>
        </div>

        <div className="outlook-metric">
          <CircleDollarSign size={18} />
          <span>Revenue vs. Average</span>
          <strong>+14%</strong>
        </div>
      </div>
    </section>
  );
}