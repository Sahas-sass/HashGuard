/// <reference types="jest" />
import { createShakeDetector } from '../quickExit';

const still = (t: number) => ({ x: 0, y: 0, z: 1, t });
const jolt = (t: number) => ({ x: 2.5, y: 0.5, z: 1, t });

describe('shake detector', () => {
  it('ignores normal handling', () => {
    const onShake = jest.fn();
    const detect = createShakeDetector(onShake);
    for (let t = 0; t < 3000; t += 60) detect({ x: 0.4, y: 0.6, z: 1.1, t });
    expect(onShake).not.toHaveBeenCalled();
  });

  it('ignores a single bump', () => {
    const onShake = jest.fn();
    const detect = createShakeDetector(onShake);
    detect(still(0));
    detect(jolt(100));
    detect(jolt(160)); // same movement
    detect(still(300));
    expect(onShake).not.toHaveBeenCalled();
  });

  it('fires on two jolts close together', () => {
    const onShake = jest.fn();
    const detect = createShakeDetector(onShake);
    detect(jolt(0));
    detect(jolt(400));
    expect(onShake).toHaveBeenCalledTimes(1);
  });

  it('does not fire when jolts are far apart', () => {
    const onShake = jest.fn();
    const detect = createShakeDetector(onShake);
    detect(jolt(0));
    detect(jolt(2000));
    expect(onShake).not.toHaveBeenCalled();
  });

  it('fires once per shake (cooldown)', () => {
    const onShake = jest.fn();
    const detect = createShakeDetector(onShake);
    for (let t = 0; t < 1200; t += 200) detect(jolt(t));
    expect(onShake).toHaveBeenCalledTimes(1);
  });
});
