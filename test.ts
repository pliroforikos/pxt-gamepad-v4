gamepadV4.onButtonPressed(gamepadV4.GamepadButton.A, function () { basic.showString("A") })
gamepadV4.onButtonPressed(gamepadV4.GamepadButton.B, function () { basic.showString("B") })
gamepadV4.onButtonPressed(gamepadV4.GamepadButton.C, function () { basic.showString("C") })
gamepadV4.onButtonPressed(gamepadV4.GamepadButton.D, function () { basic.showString("D") })
gamepadV4.onButtonPressed(gamepadV4.GamepadButton.E, function () { basic.showString("E") })
gamepadV4.onButtonPressed(gamepadV4.GamepadButton.F, function () { basic.showString("F") })
gamepadV4.onButtonPressed(gamepadV4.GamepadButton.Z, function () { basic.showString("Z") })
basic.forever(function () {
    if (gamepadV4.isPushed(gamepadV4.JoystickDirection.Forward)) {
        basic.showArrow(ArrowNames.North)
    } else if (gamepadV4.isPushed(gamepadV4.JoystickDirection.Backward)) {
        basic.showArrow(ArrowNames.South)
    }
})
