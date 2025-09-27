import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import Timer from '../components/Timer';

describe('Timer', () => {
  vi.useFakeTimers();

  it('counts down and calls onDone', async () => {
    const onDone = vi.fn();
    render(<Timer minutes={0} onDone={onDone} />);
    // Advance enough time to trigger completion
    vi.advanceTimersByTime(1500);
    expect(onDone).toHaveBeenCalled();
  });
});

