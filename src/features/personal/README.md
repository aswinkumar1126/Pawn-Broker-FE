# Personal workspace

Each employee chooses up to nine tools for the bar above the page. Alt + 1 to Alt + 9 run them in order. The list is stored on the device under the employee's name. The demo has one employee, so real sign-in is needed before several people can share a device.

Add a tool in `constants/tools.ts`. It can open a page, a panel or a payment form.

Quick entry appears in expert mode. Type a loan number, then `int`, `repay`, `redeem` or `renew`. An amount and `cash`, `upi` or `bank` are optional, for example `2048 int 1200 upi`. It fills the payment form and never sends anything by itself.
