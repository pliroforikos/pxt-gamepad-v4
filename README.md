# Gamepad V4

![Σχέδιο του Gamepad V4 με το joystick και τα κουμπιά A έως F](icon.png)

Blocks του MakeCode για το joystick και τα κουμπιά του DFRobot Gamepad V4.0 για micro:bit (DFR0536).

**Δημιουργός:** [Λέων Προκόπης](https://plarg.gr/about/), Καθηγητής Πληροφορικής

**Περισσότερα για ρομποτική:** [plarg.gr/robotics](https://plarg.gr/robotics/)

Ανεπίσημη επέκταση, δεν είναι της DFRobot.

---

MakeCode blocks for the joystick and buttons of the DFRobot Gamepad V4.0 for micro:bit (DFR0536),
by [Leon Prokopis](https://plarg.gr/en/about/), IT teacher.
This is an unofficial extension, not made by DFRobot.

## Use it

In [MakeCode](https://makecode.microbit.org), open a project, choose **Extensions** and paste:

`https://github.com/pliroforikos/pxt-gamepad-v4`

## Pins

| Part | Pin |
|---|---|
| Joystick X (left-right) | P1 |
| Joystick Y (forward-backward) | P2 |
| Joystick press (Z) | P8 |
| Buttons A, B | the micro:bit's own A and B (P5, P11) |
| Buttons C, D, E, F | P13, P14, P15, P16 |

## Example

Do not touch the joystick while the gamepad starts, because that is when it learns its rest position.

```blocks
radio.setGroup(1)
gamepadV4.calibrate()
gamepadV4.onButtonPressed(gamepadV4.GamepadButton.C, function () {
    radio.sendString("LIGHTS")
})
basic.forever(function () {
    if (gamepadV4.isPushed(gamepadV4.JoystickDirection.Forward)) {
        radio.sendString("F")
    } else if (gamepadV4.isPushed(gamepadV4.JoystickDirection.Backward)) {
        radio.sendString("B")
    } else {
        radio.sendString("S")
    }
    basic.pause(50)
})
```

If a direction comes out the wrong way round, use the **swap** block under **More**.

## Supported targets

* for PXT/microbit

## License

MIT
