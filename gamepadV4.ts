/**
 * Blocks for the DFRobot Gamepad for micro:bit V4.0 (DFR0536 V4).
 *
 * On V4.0 the joystick is analog: X on P1 and Y on P2 (0..1023, about 512 at rest).
 * The older gamepad extension reads P1/P2 as digital buttons, so it only sees a
 * direction that pulls the pin towards 0 V; the opposite direction never fires.
 * These blocks read the joystick as analog and compare it with its rest position.
 *
 * Buttons (active low): C=P13, D=P14, E=P15, F=P16, joystick press Z=P8.
 * A and B are wired to the micro:bit's own A and B buttons (P5, P11).
 */
//% weight=90 color=#e7660b icon="\uf11b" block="Gamepad V4"
namespace gamepadV4 {

    export enum JoystickAxis {
        //% block="X (left-right)"
        X = 0,
        //% block="Y (forward-backward)"
        Y = 1
    }

    export enum JoystickDirection {
        //% block="forward"
        Forward = 1,
        //% block="backward"
        Backward = 2,
        //% block="left"
        Left = 3,
        //% block="right"
        Right = 4,
        //% block="center"
        Center = 0
    }

    export enum GamepadButton {
        //% block="A"
        A = 0,
        //% block="B"
        B = 1,
        //% block="C"
        C = 2,
        //% block="D"
        D = 3,
        //% block="E"
        E = 4,
        //% block="F"
        F = 5,
        //% block="Z (joystick press)"
        Z = 6
    }

    const BUTTON_COUNT = 7
    const BUTTON_EVENT_SOURCE = 4536

    let buttonsReady = false
    let buttonWatcherRunning = false

    let centerX = 512
    let centerY = 512
    let calibrated = false
    let threshold = 200
    let invertY = false
    let invertX = false

    function readAxis(axis: JoystickAxis): number {
        if (axis == JoystickAxis.X) return pins.analogReadPin(AnalogPin.P1)
        return pins.analogReadPin(AnalogPin.P2)
    }

    function ensureCalibrated(): void {
        if (!calibrated) calibrate()
    }

    /**
     * Remember the joystick's rest position. Do not touch the joystick while this runs.
     * It runs by itself the first time the joystick is read.
     */
    //% block="Gamepad V4 calibrate joystick (do not touch it)"
    //% weight=100
    export function calibrate(): void {
        pins.setPull(DigitalPin.P1, PinPullMode.PullNone)
        pins.setPull(DigitalPin.P2, PinPullMode.PullNone)
        let sumX = 0
        let sumY = 0
        for (let i = 0; i < 10; i++) {
            sumX += readAxis(JoystickAxis.X)
            sumY += readAxis(JoystickAxis.Y)
            basic.pause(5)
        }
        centerX = Math.idiv(sumX, 10)
        centerY = Math.idiv(sumY, 10)
        calibrated = true
    }

    /**
     * Raw joystick reading, 0..1023 (about 512 at rest).
     */
    //% block="Gamepad V4 joystick %axis value"
    //% weight=95
    export function joystickValue(axis: JoystickAxis): number {
        ensureCalibrated()
        return readAxis(axis)
    }

    /**
     * True when the joystick is pushed towards the given direction.
     */
    //% block="Gamepad V4 joystick is pushed %dir"
    //% weight=90
    export function isPushed(dir: JoystickDirection): boolean {
        return direction() == dir
    }

    /**
     * The direction the joystick is pushed: forward, backward, left, right or center.
     */
    //% block="Gamepad V4 joystick direction"
    //% weight=85
    export function direction(): JoystickDirection {
        ensureCalibrated()
        let dx = readAxis(JoystickAxis.X) - centerX
        let dy = readAxis(JoystickAxis.Y) - centerY
        if (invertX) dx = -dx
        if (invertY) dy = -dy
        if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return JoystickDirection.Center
        if (Math.abs(dy) >= Math.abs(dx)) {
            return dy > 0 ? JoystickDirection.Forward : JoystickDirection.Backward
        }
        return dx > 0 ? JoystickDirection.Right : JoystickDirection.Left
    }

    // A and B share the micro:bit's own buttons, so they are not listed here.
    function buttonPin(button: GamepadButton): DigitalPin {
        switch (button) {
            case GamepadButton.C: return DigitalPin.P13
            case GamepadButton.D: return DigitalPin.P14
            case GamepadButton.E: return DigitalPin.P15
            case GamepadButton.F: return DigitalPin.P16
            default: return DigitalPin.P8
        }
    }

    function ensureButtons(): void {
        if (buttonsReady) return
        buttonsReady = true
        for (let b = GamepadButton.C; b <= GamepadButton.Z; b++) {
            pins.setPull(buttonPin(b), PinPullMode.PullUp)
        }
    }

    /**
     * True while the gamepad button is held down.
     */
    //% block="Gamepad V4 button %button is pressed"
    //% weight=84
    export function isButtonPressed(button: GamepadButton): boolean {
        if (button == GamepadButton.A) return input.buttonIsPressed(Button.A)
        if (button == GamepadButton.B) return input.buttonIsPressed(Button.B)
        ensureButtons()
        // The buttons connect the pin to ground, so 0 means pressed.
        return pins.digitalReadPin(buttonPin(button)) == 0
    }

    /**
     * Run code once each time the gamepad button is pressed.
     */
    //% block="on Gamepad V4 button %button pressed"
    //% weight=83
    export function onButtonPressed(button: GamepadButton, handler: () => void): void {
        // Event value 0 means "any event", so the values start from 1.
        control.onEvent(BUTTON_EVENT_SOURCE, button + 1, handler)
        if (buttonWatcherRunning) return
        buttonWatcherRunning = true
        control.inBackground(watchButtons)
    }

    function watchButtons(): void {
        let lastRead: boolean[] = []
        let stable: boolean[] = []
        for (let b = 0; b < BUTTON_COUNT; b++) {
            lastRead.push(false)
            stable.push(false)
        }
        while (true) {
            for (let b = 0; b < BUTTON_COUNT; b++) {
                let now = isButtonPressed(b)
                // Two equal readings in a row filter out contact bounce.
                if (now == lastRead[b] && now != stable[b]) {
                    stable[b] = now
                    if (now) control.raiseEvent(BUTTON_EVENT_SOURCE, b + 1)
                }
                lastRead[b] = now
            }
            basic.pause(20)
        }
    }

    /**
     * How far the joystick must move from rest before it counts as pushed. eg: 200
     */
    //% block="Gamepad V4 set joystick sensitivity %value"
    //% value.min=50 value.max=450 value.defl=200
    //% weight=80 advanced=true
    export function setThreshold(value: number): void {
        threshold = Math.max(50, Math.min(450, value))
    }

    /**
     * Swap forward/backward (Y) or left/right (X) if they come out the wrong way round.
     */
    //% block="Gamepad V4 swap %axis direction %on"
    //% on.shadow="toggleOnOff"
    //% weight=75 advanced=true
    export function swapAxis(axis: JoystickAxis, on: boolean): void {
        if (axis == JoystickAxis.X) invertX = on
        else invertY = on
    }
}
