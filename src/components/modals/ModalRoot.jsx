import React from 'react';
import { useApp } from '../../context/AppContext';
import { LoginModal, SignupModal } from './AuthModals';
import BookingModal from './BookingModal';
import ConfirmModal from './ConfirmModal';
import EditRideModal from './EditRideModal';
import EditScheduleModal from './EditScheduleModal';
import FareInfoModal from './FareInfoModal';
import RateModal from './RateModal';
import ReviewModal from './ReviewModal';

export default function ModalRoot() {
  const { modal, closeModal } = useApp();
  if (!modal) return null;

  const isWide = modal.type === 'signup';
  const extraClass =
    modal.type === 'booking' || modal.type === 'fareInfo'
      ? 'booking-modal'
      : modal.type === 'editRide' || modal.type === 'editSchedule'
      ? 'edit-modal'
      : '';

  return (
    <div
      className="modal-backdrop open"
      id="modal-root"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div
        className={`modal${isWide ? ' modal-wide' : ''}${extraClass ? ' ' + extraClass : ''}`}
        role="dialog"
        aria-modal="true"
      >
        {modal.type === 'login' && <LoginModal />}
        {modal.type === 'signup' && <SignupModal />}
        {modal.type === 'booking' && <BookingModal rideId={modal.payload} />}
        {modal.type === 'editRide' && <EditRideModal rideId={modal.payload} />}
        {modal.type === 'editSchedule' && <EditScheduleModal scheduleId={modal.payload} />}
        {modal.type === 'rate' && <RateModal bookingId={modal.payload} />}
        {modal.type === 'review' && <ReviewModal />}
        {modal.type === 'fareInfo' && <FareInfoModal city={modal.payload} />}
        {modal.type === 'confirm' && <ConfirmModal {...modal.payload} />}
      </div>
    </div>
  );
}
