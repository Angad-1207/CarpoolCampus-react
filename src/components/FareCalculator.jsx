import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CITIES, CITY_DIST, FUEL_PRICE, dateInDays, fareFor, rs, todayISO } from '../utils/helpers';

export default function FareCalculator({ embedded = false, onOffer }) {
  const { openModal, setOfferPrefill } = useApp();
  const navigate = useNavigate();

  const [city, setCity] = useState('Mohali');
  const [dir, setDir] = useState('to');
  const [veh, setVeh] = useState('Car');
  const [trip, setTrip] = useState('one');
  const [pass, setPass] = useState(3);
  const [date, setDate] = useState(dateInDays(1));

  const dist = CITY_DIST[city];
  const f = fareFor(dist, veh, pass, trip);
  const bike = veh === 'Bike';
  const cab = dist * 14 * f.legs;
  const save = Math.max(0, cab - f.perSeat);
  const mins = Math.round((dist / 45) * 60);
  const month = save * 22;
  const co2 = dist * (bike ? 0.07 : 0.17) * f.legs * f.passengers;
  const rt = f.legs === 2;
  const from = dir === 'to' ? city : 'Chitkara';
  const to = dir === 'to' ? 'Chitkara' : city;

  const setPassClamped = (n) => setPass(Math.min(4, Math.max(1, n)));

  const handleOfferClick = () => {
    const offerTrip = trip === 'round' ? 'round' : dir === 'to' ? 'morning' : 'evening';
    const prefill = {
      price: f.perSeat,
      vehicle: veh,
      seats: f.passengers,
      trip: offerTrip,
      city
    };
    if (onOffer) {
      onOffer(prefill);
      return;
    }
    setOfferPrefill(prefill);
    navigate('/offer-ride');
  };

  const citySelect = (
    <select
      id="fare-city"
      className="fx-input"
      value={city}
      onChange={(e) => setCity(e.target.value)}
    >
      {CITIES.map((c) => (
        <option key={c} value={c}>
          {c} ({CITY_DIST[c]} km)
        </option>
      ))}
    </select>
  );

  const campusSelect = (
    <select className="fx-input" disabled>
      <option>Chitkara University, Rajpura</option>
    </select>
  );

  return (
    <section
      className={`fare-section${embedded ? ' fare-embedded' : ''}`}
      id={embedded ? undefined : 'fare-section'}
    >
      <div className="container">
        <div className="cor-head fx-head">
          <div className="cor-eyebrow">Fare Calculator</div>
          <h2>
            Carpool Fare Calculator{' '}
            <button
              type="button"
              className="info-btn fx-info"
              aria-label="How is your fare calculated?"
              title="How is your fare calculated?"
              onClick={() => openModal('fareInfo', city)}
            >
              <i className="fa-solid fa-info"></i>
            </button>
          </h2>
          <p>Your journey, shared and affordable. Pick your city and see a fair split instantly.</p>
        </div>

        <div className="fx-card" id="fare-card">
          <div className="fx-form">
            <div className="fx-route" id="fare-route-row">
              <div className="fx-field">
                <label className="fx-label">
                  <i className="fa-solid fa-location-dot"></i> Pick-up
                </label>
                {dir === 'to' ? citySelect : campusSelect}
              </div>

              <button
                type="button"
                className="fx-swap"
                aria-label="Swap pick-up and drop"
                onClick={() => setDir((d) => (d === 'to' ? 'from' : 'to'))}
              >
                <i className="fa-solid fa-right-left"></i>
              </button>

              <div className="fx-field">
                <label className="fx-label">
                  <i className="fa-solid fa-flag-checkered"></i> Drop
                </label>
                {dir === 'to' ? campusSelect : citySelect}
              </div>
            </div>

            <div className="fx-two">
              <div className="fx-field">
                <label className="fx-label" htmlFor="fare-date">
                  <i className="fa-regular fa-calendar"></i> Travel Date
                </label>
                <input
                  type="date"
                  id="fare-date"
                  className="fx-input"
                  min={todayISO()}
                  value={date}
                  onChange={(e) => setDate(e.target.value || dateInDays(1))}
                />
              </div>

              <div className="fx-field">
                <label className="fx-label">
                  <i className="fa-solid fa-car"></i> Vehicle
                </label>
                <div className="fx-seg">
                  <button
                    type="button"
                    className={veh === 'Car' ? 'active' : ''}
                    onClick={() => setVeh('Car')}
                  >
                    <i className="fa-solid fa-car-side"></i> Car
                  </button>
                  <button
                    type="button"
                    className={veh === 'Bike' ? 'active' : ''}
                    onClick={() => setVeh('Bike')}
                  >
                    <i className="fa-solid fa-motorcycle"></i> Bike
                  </button>
                </div>
              </div>
            </div>

            <div className="fx-field">
              <label className="fx-label">
                <i className="fa-solid fa-route"></i> Trip Type
              </label>
              <div className="fx-seg">
                <button
                  type="button"
                  className={trip === 'one' ? 'active' : ''}
                  onClick={() => setTrip('one')}
                >
                  <i className="fa-solid fa-arrow-right"></i> One Way
                </button>
                <button
                  type="button"
                  className={trip === 'round' ? 'active' : ''}
                  onClick={() => setTrip('round')}
                >
                  <i className="fa-solid fa-right-left"></i> Round Trip
                </button>
              </div>
            </div>

            <div className="fx-field">
              <label className="fx-label" htmlFor="fare-pass">
                <i className="fa-solid fa-users"></i> Passengers
              </label>
              <div className="fx-pass">
                <button
                  type="button"
                  aria-label="Fewer passengers"
                  onClick={() => setPassClamped(pass - 1)}
                >
                  −
                </button>
                <input
                  type="range"
                  id="fare-pass"
                  min="1"
                  max="4"
                  value={f.passengers}
                  disabled={bike}
                  onChange={(e) => setPassClamped(parseInt(e.target.value, 10))}
                />
                <button
                  type="button"
                  aria-label="More passengers"
                  onClick={() => setPassClamped(pass + 1)}
                >
                  +
                </button>
                <output id="fare-pass-out">{f.passengers}</output>
              </div>
              <div className="fx-hint" id="fare-pass-hint">
                {bike
                  ? 'A bike carries 1 passenger.'
                  : `Driver + ${f.passengers} passenger${f.passengers === 1 ? '' : 's'} share the cost.`}
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-block fx-cta"
              id="fare-offer"
              onClick={handleOfferClick}
            >
              Offer a ride at {rs(f.perSeat)} per seat <i className="fa-solid fa-arrow-right"></i>
            </button>

            <div className="fx-assume">
              <i className="fa-solid fa-circle-info"></i>
              <span>
                Based on petrol at <b>{rs(FUEL_PRICE)} per litre</b>, 15 km/L for a car and 40 km/L
                for a bike, using approximate road distances to campus. The driver shares the cost
                too.
              </span>
            </div>
          </div>

          <div className="fx-result" id="fare-right">
            <div className="fx-top">
              <span className="fx-chip">
                <i className="fa-solid fa-location-dot"></i> {from}{' '}
                <i className="fa-solid fa-arrow-right"></i> {to}
              </span>
              <span className="fx-chip">
                {bike ? 'Bike' : 'Car'} • {rt ? 'Round trip' : 'One way'}
              </span>
            </div>

            <div className="fx-amount">
              <div className="fx-amt-lbl">Each passenger pays</div>
              <div className="fx-amt" id="fare-each">
                {rs(f.perSeat)}
              </div>
              <div className="fx-amt-sub">
                Total trip fuel cost {rs(f.total)} shared by {f.riders}{' '}
                {f.riders === 1 ? 'person' : 'people'}
              </div>
            </div>

            <div className="fx-tiles">
              <div className="fx-tile">
                <i className="fa-solid fa-road"></i>
                <b>{f.dist * f.legs} km</b>
                <span>Distance{rt ? ' (both ways)' : ''}</span>
              </div>
              <div className="fx-tile">
                <i className="fa-regular fa-clock"></i>
                <b>~{mins} min</b>
                <span>Time{rt ? ' (each way)' : ''}</span>
              </div>
              <div className="fx-tile">
                <i className="fa-solid fa-gas-pump"></i>
                <b>{rs(f.fuelCost)}</b>
                <span>Fuel at {rs(FUEL_PRICE)}/L</span>
              </div>
            </div>

            <div className="fx-rows" id="fare-summary">
              <div>
                <span>Fuel cost</span>
                <b>{rs(f.fuelCost)}</b>
              </div>
              <div>
                <span>Shared between</span>
                <b>
                  {f.riders} {f.riders === 1 ? 'person' : 'people'} (incl. driver)
                </b>
              </div>
              <div className="fx-total">
                <span>Each passenger pays</span>
                <b>{rs(f.perSeat)}</b>
              </div>
            </div>

            <div className="fx-split-lbl">Split between</div>
            {bike ? (
              <div className="fx-note">
                A bike carries 1 passenger, so the fuel is split between you and the driver.
              </div>
            ) : (
              <div className="fx-split">
                {[1, 2, 3, 4].map((k) => (
                  <button
                    key={k}
                    type="button"
                    className={k === f.passengers ? 'active' : ''}
                    onClick={() => setPass(k)}
                  >
                    <span>
                      {k}
                      {k === 1 ? ' person' : ' people'}
                    </span>
                    <b>{rs(fareFor(CITY_DIST[city], veh, k, trip).perSeat)}</b>
                  </button>
                ))}
              </div>
            )}

            <div className="fx-foot">
              <div className="fx-save">
                <i className="fa-solid fa-piggy-bank"></i>
                <span>
                  A cab would cost about <b>{rs(cab)}</b>. You save <b>{rs(save)}</b> per trip (
                  <b>{rs(month)}</b> over a 22-day month).
                </span>
              </div>
              <div className="fx-save">
                <i className="fa-solid fa-leaf"></i>
                <span>
                  <b>{co2.toFixed(1)} kg CO₂ saved</b> by sharing this{' '}
                  {rt ? 'round trip' : 'ride'} instead of travelling solo.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
