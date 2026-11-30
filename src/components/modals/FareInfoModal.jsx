import React from 'react';
import { useApp } from '../../context/AppContext';
import { CITY_DIST, FUEL_PRICE, fareFor, rs } from '../../utils/helpers';

export default function FareInfoModal({ city = 'Mohali' }) {
  const { closeModal } = useApp();
  const d = CITY_DIST[city] || 34;
  const ex = fareFor(d, 'Car', 3, 'one');

  return (
    <>
      <div className="bm-head">
        <h3>
          <i className="fa-solid fa-calculator"></i> How is your fare calculated?
        </h3>
        <button type="button" className="bm-x" aria-label="Close" onClick={closeModal}>
          ×
        </button>
      </div>
      <div className="bm-body">
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
          The Fare Calculator and the suggested price on Offer a Ride use this same formula.
        </p>
        <div className="formula-box">
          <b>1. Fuel cost (total trip cost)</b> = (Distance ÷ Mileage) × Fuel price
          <small>
            Mileage is 15 km per litre for a car and 40 km per litre for a bike. Fuel price is{' '}
            {rs(FUEL_PRICE)} per litre of petrol. For a round trip the distance is counted twice.
          </small>
        </div>
        <div className="formula-box">
          <b>2. Cost per person</b> = Total trip cost ÷ (Passengers + 1 driver)
          <small>
            The driver shares the cost too. The result is rounded to the nearest ₹5, never below ₹20,
            and never above ₹150 per one-way trip.
          </small>
        </div>

        <h4 style={{ margin: '14px 0 0' }}>
          Example: {city} to campus, car, 3 passengers, one way
        </h4>
        <table className="fare-table">
          <tbody>
            <tr>
              <td>
                Fuel cost = ({d} ÷ {ex.mileage}) × {FUEL_PRICE}
              </td>
              <td>{rs(ex.fuelCost)}</td>
            </tr>
            <tr>
              <td>
                Shared between 3 passengers + driver = {ex.riders} people
              </td>
              <td>{rs(ex.total / ex.riders)} each</td>
            </tr>
            <tr className="total">
              <td>Rounded cost per person</td>
              <td>{rs(ex.perSeat)}</td>
            </tr>
          </tbody>
        </table>

        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '10px' }}>
          Distances are approximate road distances from each city to the campus, so treat this as an
          estimate. Drivers can still set their own final price.
        </p>
        <div style={{ textAlign: 'right', marginTop: '12px' }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={closeModal}>
            Got it
          </button>
        </div>
      </div>
    </>
  );
}
