"use client"

import { Select } from "@base-ui/react/select"
import { CheckIcon, ChevronDownIcon } from "lucide-react"
import * as React from "react"
import { cn } from "cn"

type NativeSelectProps = Omit<React.ComponentProps<"select">, "size"> & {
  size?: "sm" | "default"
}

interface Choice {
  value: string
  label: string
  disabled: boolean
  group: string | null
}

/** The options as the hidden <select> has them, so <option> children keep working unchanged. */
function readChoices(el: HTMLSelectElement): Choice[] {
  return Array.from(el.options).map((o) => ({
    value: o.value,
    label: o.label || o.text,
    disabled: o.disabled,
    group: o.parentElement instanceof HTMLOptGroupElement ? o.parentElement.label : null,
  }))
}

const sameChoices = (a: Choice[], b: Choice[]) =>
  a.length === b.length &&
  a.every((c, i) => c.value === b[i].value && c.label === b[i].label && c.disabled === b[i].disabled && c.group === b[i].group)

/**
 * A dropdown in the app's own style instead of the browser's plain list.
 *
 * A real <select> stays in the page, hidden, and is still the field: it holds the value,
 * is sent with the form, and fires onChange, so forms, "unsaved changes" checks and
 * controlled values work exactly as with a plain <select>. Picking an option in the
 * styled list sets the hidden select and fires its change event.
 */
function NativeSelect({ className, size = "default", ref, id, title, disabled, ...props }: NativeSelectProps) {
  const selectRef = React.useRef<HTMLSelectElement | null>(null)
  const [choices, setChoices] = React.useState<Choice[]>([])
  const [value, setValue] = React.useState("")

  const sync = React.useCallback(() => {
    const el = selectRef.current
    if (!el) return
    const next = readChoices(el)
    setChoices((prev) => (sameChoices(prev, next) ? prev : next))
    setValue(el.value)
  }, [])

  // After every render: options or a controlled value may have changed.
  React.useLayoutEffect(sync)

  React.useEffect(() => {
    const el = selectRef.current
    const form = el?.form
    if (!el) return
    // A form reset puts the select back after the event, so read it a moment later.
    const onReset = () => setTimeout(sync, 0)
    el.addEventListener("change", sync)
    form?.addEventListener("reset", onReset)
    return () => {
      el.removeEventListener("change", sync)
      form?.removeEventListener("reset", onReset)
    }
  }, [sync])

  const choose = (next: string) => {
    const el = selectRef.current
    if (!el || next === el.value) return
    // React tracks a select's value itself, so set it through the native setter for onChange to fire.
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")?.set?.call(el, next)
    el.dispatchEvent(new Event("change", { bubbles: true }))
    sync()
  }

  const setRefs = (el: HTMLSelectElement | null) => {
    selectRef.current = el
    if (typeof ref === "function") ref(el)
    else if (ref) ref.current = el
  }

  const groups: { label: string | null; items: Choice[] }[] = []
  for (const c of choices) {
    const last = groups.at(-1)
    if (last && last.label === c.group) last.items.push(c)
    else groups.push({ label: c.group, items: [c] })
  }

  return (
    <div
      className={cn("group/native-select relative w-fit has-[button:disabled]:opacity-50", className)}
      data-slot="native-select-wrapper"
      data-size={size}
    >
      <select
        {...props}
        ref={setRefs}
        disabled={disabled}
        data-slot="native-select"
        tabIndex={-1}
        aria-hidden
        className="sr-only"
      />
      <Select.Root
        value={value}
        onValueChange={(v) => choose(String(v ?? ""))}
        items={choices.map((c) => ({ value: c.value, label: c.label }))}
        disabled={disabled}
        modal={false}
      >
        <Select.Trigger
          id={id}
          title={title}
          aria-label={props["aria-label"]}
          aria-invalid={props["aria-invalid"]}
          data-size={size}
          className="flex h-(--control-h) w-full min-w-0 items-center gap-2 rounded-lg border border-input bg-transparent py-1 pr-2.5 pl-3 text-left text-base transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[popup-open]:border-ring data-[size=sm]:h-(--control-h-sm) data-[size=sm]:rounded-[min(var(--radius-md),10px)] data-[size=sm]:py-0.5 md:text-sm dark:bg-input/30 dark:hover:bg-input/50"
        >
          <Select.Value className="min-w-0 flex-1 truncate" />
          <Select.Icon className="shrink-0 text-muted-foreground">
            <ChevronDownIcon className="size-4" aria-hidden />
          </Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner sideOffset={6} collisionPadding={12} alignItemWithTrigger={false} className="z-50 outline-none">
            <Select.Popup className="glass max-h-[min(var(--available-height),22rem)] min-w-(--anchor-width) overflow-y-auto rounded-2xl bg-popover/85 p-1.5 text-sm text-popover-foreground shadow-xl outline-none transition-[opacity,scale] data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
              {groups.map((g, gi) => {
                const items = g.items.map((c) => (
                  <Select.Item
                    key={c.value}
                    value={c.value}
                    disabled={c.disabled}
                    className="flex min-h-10 cursor-default items-center gap-3 rounded-xl px-3 py-2 outline-none select-none data-[disabled]:opacity-40 data-[highlighted]:bg-foreground/[0.07] data-[selected]:font-semibold md:min-h-9"
                  >
                    <Select.ItemText className="min-w-0 flex-1">{c.label}</Select.ItemText>
                    <Select.ItemIndicator className="shrink-0">
                      <CheckIcon className="size-4" aria-hidden />
                    </Select.ItemIndicator>
                  </Select.Item>
                ))
                return g.label == null ? (
                  <React.Fragment key={`g${gi}`}>{items}</React.Fragment>
                ) : (
                  <Select.Group key={`g${gi}`} className="pt-1">
                    <Select.GroupLabel className="px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground">{g.label}</Select.GroupLabel>
                    {items}
                  </Select.Group>
                )
              })}
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </div>
  )
}

function NativeSelectOption(props: React.ComponentProps<"option">) {
  return <option data-slot="native-select-option" {...props} />
}

function NativeSelectOptGroup(props: React.ComponentProps<"optgroup">) {
  return <optgroup data-slot="native-select-optgroup" {...props} />
}

export { NativeSelect, NativeSelectOptGroup, NativeSelectOption }
