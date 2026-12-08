import rule from '../../src/rules/has-valid-accessibility-actions';
import { jsxTester, tsxTester } from '../helpers/rule-tester';

const actions = `accessibilityActions={[
  { name: 'activate' },
  { name: 'delete', label: 'Delete message' },
]}`;

jsxTester.run('has-valid-accessibility-actions: unhandled actions', rule, {
  valid: [
    // Every declared action has a case.
    `<View ${actions} onAccessibilityAction={(event) => {
      switch (event.nativeEvent.actionName) {
        case 'activate': open(); break;
        case 'delete': remove(); break;
      }
    }} />`,
    // Fall-through cases, a destructured nativeEvent and a function expression.
    `<View ${actions} onAccessibilityAction={function ({ nativeEvent }) {
      switch (nativeEvent.actionName) {
        case 'activate':
        case 'delete':
          run();
      }
    }} />`,
    // Two switches on the event together handle both actions.
    `<View ${actions} onAccessibilityAction={(e) => {
      switch (e.nativeEvent.actionName) { case 'activate': open(); }
      switch (e.nativeEvent.actionName) { case 'delete': remove(); }
    }} />`,
    // A default case may handle anything.
    `<View ${actions} onAccessibilityAction={(e) => {
      switch (e.nativeEvent.actionName) {
        case 'activate': open(); break;
        default: log();
      }
    }} />`,
    // A case that isn't a string literal can't be read.
    `<View ${actions} onAccessibilityAction={(e) => {
      switch (e.nativeEvent.actionName) {
        case ACTIONS.activate: open(); break;
      }
    }} />`,
    // actionName read outside the switch may handle the rest.
    `<View ${actions} onAccessibilityAction={(e) => {
      if (e.nativeEvent.actionName === 'delete') remove();
      switch (e.nativeEvent.actionName) {
        case 'activate': open(); break;
      }
    }} />`,
    `<View ${actions} onAccessibilityAction={(e) => {
      switch (e.nativeEvent.actionName) {
        case 'activate': open(); break;
      }
      later(() => handle(e.nativeEvent.actionName));
    }} />`,
    // Handlers it can't see into: a reference, a call, an expression body, no switch.
    `<View ${actions} onAccessibilityAction={onAction} />`,
    `<View ${actions} onAccessibilityAction={makeHandler(item)} />`,
    `<View ${actions} onAccessibilityAction={(e) => handle(e.nativeEvent.actionName)} />`,
    `<View ${actions} onAccessibilityAction={(e) => { handle(e.nativeEvent.actionName); }} />`,
    // The event goes somewhere other than the switch, so it may be handled there.
    `<View
      accessibilityActions={[{ name: 'activate' }, { name: 'delete', label: 'Delete' }]}
      onAccessibilityAction={(event) => {
        switch (event.nativeEvent.actionName) {
          case 'activate': open(); break;
        }
        props.onAccessibilityAction?.(event);
      }}
    />`,
    `<View ${actions} onAccessibilityAction={(event) => {
      switch (event.nativeEvent.actionName) {
        case 'activate': open(); break;
      }
      const { actionName } = event.nativeEvent;
      if (actionName === 'delete') remove();
    }} />`,
    `<View ${actions} onAccessibilityAction={({ nativeEvent }) => {
      switch (nativeEvent.actionName) { case 'activate': open(); }
      log(nativeEvent);
    }} />`,
    `<View ${actions} onAccessibilityAction={function () {
      switch (arguments[0].nativeEvent.actionName) { case 'activate': open(); }
    }} />`,
    `<View ${actions} onAccessibilityAction={function (event) {
      switch (event.nativeEvent.actionName) { case 'activate': open(); }
      forward(arguments[0]);
    }} />`,
    // Destructuring more than nativeEvent, or actionName itself.
    `<View ${actions} onAccessibilityAction={({ nativeEvent: { actionName } }) => {
      switch (actionName) { case 'activate': open(); }
    }} />`,
    `<View ${actions} onAccessibilityAction={({ nativeEvent, ...rest }) => {
      switch (nativeEvent.actionName) { case 'activate': open(); }
    }} />`,
    // A switch on something else.
    `<View ${actions} onAccessibilityAction={(e) => {
      switch (mode) { case 'edit': save(); }
    }} />`,
    // Actions it can't name: spreads, variables and dynamic names.
    `<View
      accessibilityActions={[...extra, baseAction, { name: actionName, label }]}
      onAccessibilityAction={(e) => {
        switch (e.nativeEvent.actionName) { case 'activate': open(); }
      }}
    />`,
    // Spread props on the element don't hide anything this check reads.
    `<View {...props} accessibilityActions={[{ name: 'activate' }]} onAccessibilityAction={(e) => {
      switch (e.nativeEvent.actionName) { case 'activate': open(); }
    }} />`,
  ],
  invalid: [
    {
      code: `<View ${actions} onAccessibilityAction={(event) => {
        switch (event.nativeEvent.actionName) {
          case 'activate': open(); break;
        }
      }} />`,
      errors: [{ messageId: 'unhandledAction', data: { name: 'delete' } }],
    },
    {
      // Optional chaining, a template literal case and two missing actions.
      code: `<View
        accessibilityActions={[
          { name: 'increment' },
          { name: 'decrement' },
          { name: 'magicTap' },
        ]}
        onAccessibilityAction={(event) => {
          switch (event?.nativeEvent?.actionName) {
            case \`magicTap\`: play();
          }
        }}
      />`,
      errors: [
        { messageId: 'unhandledAction', data: { name: 'increment' } },
        { messageId: 'unhandledAction', data: { name: 'decrement' } },
      ],
    },
    {
      // A renamed destructured nativeEvent, and a nested switch.
      code: `<View
        accessibilityActions={[{ name: 'activate' }, { name: 'escape' }]}
        onAccessibilityAction={({ nativeEvent: e }) => {
          if (enabled) {
            switch (e.actionName) { case 'activate': open(); }
          }
        }}
      />`,
      errors: [{ messageId: 'unhandledAction', data: { name: 'escape' } }],
    },
    {
      // Known actions are still checked next to ones it can't name.
      code: `<View
        accessibilityActions={[...extra, { name: 'escape' }]}
        onAccessibilityAction={({ nativeEvent }) => {
          switch (nativeEvent.actionName) { case 'activate': open(); }
        }}
      />`,
      errors: [{ messageId: 'unhandledAction', data: { name: 'escape' } }],
    },
    {
      // A duplicated action is reported once.
      code: `<View
        accessibilityActions={[{ name: 'activate' }, { name: 'activate' }]}
        onAccessibilityAction={(e) => { switch (e.nativeEvent.actionName) { case 'escape': close(); } }}
      />`,
      errors: [{ messageId: 'unhandledAction', data: { name: 'activate' } }],
    },
  ],
});

tsxTester.run('has-valid-accessibility-actions: unhandled actions (TSX)', rule, {
  valid: [
    `<View
      accessibilityActions={[{ name: 'activate' }] as const}
      onAccessibilityAction={(e: AccessibilityActionEvent) => {
        switch (e.nativeEvent.actionName as string) { case 'activate': open(); }
      }}
    />`,
  ],
  invalid: [
    {
      code: `<View
        accessibilityActions={[{ name: 'activate' }, { name: 'escape' }] satisfies AccessibilityActionInfo[]}
        onAccessibilityAction={(e: AccessibilityActionEvent): void => {
          switch (e.nativeEvent.actionName) { case 'activate': open(); }
        }}
      />`,
      errors: [{ messageId: 'unhandledAction', data: { name: 'escape' } }],
    },
  ],
});
