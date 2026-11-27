// Yes/no confirmation that works on phones (Alert) and in the web preview.
import { Alert, Platform } from 'react-native';

import i18n from '@/i18n';

type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel: string;
  destructive?: boolean;
};

export function confirm({ title, message, confirmLabel, destructive }: ConfirmOptions): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(globalThis.confirm?.(`${title}\n\n${message}`) ?? false);
  }
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: i18n.t('common.cancel'), style: 'cancel', onPress: () => resolve(false) },
        { text: confirmLabel, style: destructive ? 'destructive' : 'default', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

/** One-button information message. */
export function notice(title: string, message: string): void {
  if (Platform.OS === 'web') globalThis.alert?.(`${title}\n\n${message}`);
  else Alert.alert(title, message, [{ text: i18n.t('common.ok') }]);
}

type ChooseOptions<T extends string> = {
  title: string;
  message: string;
  /** Two choices; a Cancel button is added automatically. */
  options: [{ value: T; label: string }, { value: T; label: string }];
};

/** Asks the person to pick one of two options. Resolves null on cancel. */
export function choose<T extends string>({ title, message, options }: ChooseOptions<T>): Promise<T | null> {
  const [first, second] = options;
  if (Platform.OS === 'web') {
    // Browsers only offer OK/Cancel: OK picks the first option.
    const ok = globalThis.confirm?.(`${title}\n\n${message}\n\nOK: ${first.label}\nCancel: ${second.label}`);
    return Promise.resolve(ok ? first.value : second.value);
  }
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: i18n.t('common.cancel'), style: 'cancel', onPress: () => resolve(null) },
        { text: second.label, onPress: () => resolve(second.value) },
        { text: first.label, onPress: () => resolve(first.value) },
      ],
      { cancelable: true, onDismiss: () => resolve(null) },
    );
  });
}
