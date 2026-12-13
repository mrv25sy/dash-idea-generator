import { useEffect, useRef, type ComponentProps } from "react";

type NativeProps<T extends "input" | "textarea"> = Omit<ComponentProps<T>, "value" | "defaultValue" | "onChange" | "onInput"> & {
  value: string;
  onValueChange: (value: string) => void;
};

// Let the native keyboard own the draft and selection. Only external changes
// (such as Discard) need to write a value back into the focused DOM element.
function useNativeDraft<T extends HTMLInputElement | HTMLTextAreaElement>(value: string) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const field = ref.current;
    if (field && field.value !== value) field.value = value;
  }, [value]);
  return ref;
}

export function AdminTextInput({ value, onValueChange, ...props }: NativeProps<"input">) {
  const ref = useNativeDraft<HTMLInputElement>(value);
  return <input {...props} ref={ref} defaultValue={value} onInput={(event) => onValueChange(event.currentTarget.value)} />;
}

export function AdminTextArea({ value, onValueChange, ...props }: NativeProps<"textarea">) {
  const ref = useNativeDraft<HTMLTextAreaElement>(value);
  return <textarea {...props} ref={ref} defaultValue={value} onInput={(event) => onValueChange(event.currentTarget.value)} />;
}