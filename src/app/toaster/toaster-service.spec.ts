import { TestBed } from '@angular/core/testing';
import { SUCCESS_DURATION_MS, ToasterService } from './toaster-service';

describe('ToasterService', () => {
  let service: ToasterService;

  beforeEach(() => {
    vi.useFakeTimers();
    service = TestBed.inject(ToasterService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should add an error message', () => {
    service.showError('Échec');
    expect(service.toasts()).toEqual([{ id: 1, type: 'error', message: 'Échec' }]);
  });

  it('should keep error messages until they are closed', () => {
    service.showError('Échec');
    vi.advanceTimersByTime(SUCCESS_DURATION_MS * 10);
    expect(service.toasts().length).toBe(1);

    service.close(service.toasts()[0].id);
    expect(service.toasts()).toEqual([]);
  });

  it('should remove success messages after the display duration', () => {
    service.showSuccess('Enregistré');
    vi.advanceTimersByTime(SUCCESS_DURATION_MS - 1);
    expect(service.toasts().length).toBe(1);

    vi.advanceTimersByTime(1);
    expect(service.toasts()).toEqual([]);
  });

  it('should stack messages in display order with distinct ids', () => {
    service.showError('Premier');
    service.showSuccess('Second');
    const toasts = service.toasts();
    expect(toasts.map((t) => t.message)).toEqual(['Premier', 'Second']);
    expect(toasts[0].id).not.toBe(toasts[1].id);
  });

  it('should not remove a paused success message', () => {
    service.showSuccess('Enregistré');
    const id = service.toasts()[0].id;

    service.pause(id);
    vi.advanceTimersByTime(SUCCESS_DURATION_MS * 2);
    expect(service.toasts().length).toBe(1);
  });

  it('should restart a full display duration when a success message is resumed', () => {
    service.showSuccess('Enregistré');
    const id = service.toasts()[0].id;
    vi.advanceTimersByTime(SUCCESS_DURATION_MS - 1000);

    service.pause(id);
    service.resume(id);
    vi.advanceTimersByTime(SUCCESS_DURATION_MS - 1);
    expect(service.toasts().length).toBe(1);

    vi.advanceTimersByTime(1);
    expect(service.toasts()).toEqual([]);
  });

  it('should not start a timer when an error message is resumed', () => {
    service.showError('Échec');
    const id = service.toasts()[0].id;

    service.resume(id);
    vi.advanceTimersByTime(SUCCESS_DURATION_MS * 2);
    expect(service.toasts().length).toBe(1);
  });
});
