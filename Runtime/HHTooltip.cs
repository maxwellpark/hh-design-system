using UnityEngine;
using UnityEngine.UIElements;
using PointerType = UnityEngine.UIElements.PointerType;

namespace HootonHeroics.DesignSystem
{
    /// Shows a label below its target (above it near the bottom of the document) after a hover or focus delay, or while a finger rests on it, since runtime panels don't show `tooltip`; icon buttons have one already.
    public class HHTooltip : Manipulator
    {
        public const string UssClassName = "hh-tooltip";
        public const long DefaultDelayMs = 500;
        /// The space between the target and the label.
        public const float Gap = 4f;

        private readonly string text;
        private readonly Label label;
        private IVisualElementScheduledItem pending;

        /// With no text, the target's own `tooltip` is shown.
        public HHTooltip(string text = null, long delayMs = DefaultDelayMs)
        {
            this.text = text;
            DelayMs = delayMs;
            label = new Label { pickingMode = PickingMode.Ignore };
            label.AddToClassList(UssClassName);
        }

        public long DelayMs { get; }

        public bool IsShowing => label.parent != null;

        public string Text => string.IsNullOrEmpty(text) ? target?.tooltip : text;

        /// The element the label is drawn in, where a test sets one; otherwise see TopLevel.
        internal VisualElement Layer { get; set; }

        // The target's ancestor just under the panel root: the document, which carries the HH stylesheets
        internal static VisualElement TopLevel(VisualElement element)
        {
            var top = element;
            while (top?.parent != null && top.parent != top.panel?.visualTree)
            {
                top = top.parent;
            }
            return top;
        }

        protected override void RegisterCallbacksOnTarget()
        {
            target.RegisterCallback<PointerEnterEvent>(OnEnter);
            target.RegisterCallback<FocusInEvent>(OnEnter);
            target.RegisterCallback<PointerLeaveEvent>(OnLeave);
            target.RegisterCallback<FocusOutEvent>(OnLeave);
            target.RegisterCallback<DetachFromPanelEvent>(OnLeave);
            target.RegisterCallback<KeyDownEvent>(OnKey);
            // Trickle down, since a button's own handler runs first otherwise and may end the event there
            target.RegisterCallback<PointerDownEvent>(OnPress, TrickleDown.TrickleDown);
            target.RegisterCallback<PointerUpEvent>(OnRelease, TrickleDown.TrickleDown);
            target.RegisterCallback<PointerCancelEvent>(OnLeave, TrickleDown.TrickleDown);
        }

        protected override void UnregisterCallbacksFromTarget()
        {
            target.UnregisterCallback<PointerEnterEvent>(OnEnter);
            target.UnregisterCallback<FocusInEvent>(OnEnter);
            target.UnregisterCallback<PointerLeaveEvent>(OnLeave);
            target.UnregisterCallback<FocusOutEvent>(OnLeave);
            target.UnregisterCallback<DetachFromPanelEvent>(OnLeave);
            target.UnregisterCallback<KeyDownEvent>(OnKey);
            target.UnregisterCallback<PointerDownEvent>(OnPress, TrickleDown.TrickleDown);
            target.UnregisterCallback<PointerUpEvent>(OnRelease, TrickleDown.TrickleDown);
            target.UnregisterCallback<PointerCancelEvent>(OnLeave, TrickleDown.TrickleDown);
            Hide();
        }

        private void OnEnter(EventBase e)
        {
            pending?.Pause();
            pending = target.schedule.Execute(Show).StartingIn(DelayMs);
        }

        private void OnLeave(EventBase e)
        {
            Hide();
        }

        private void OnPress(PointerDownEvent e)
        {
            Hide();
            if (IsFinger(e.pointerType))
            {
                var pointer = e.pointerId;
                pending = target.schedule.Execute(() => ShowHeld(pointer)).StartingIn(DelayMs);
            }
        }

        private void OnRelease(PointerUpEvent e)
        {
            if (IsFinger(e.pointerType))
            {
                Hide();
            }
        }

        /// A finger or a pen has no hover before it presses, so a hold stands in for one.
        internal static bool IsFinger(string pointerType)
        {
            return pointerType == PointerType.touch || pointerType == PointerType.pen;
        }

        /// Shows the label under a held finger, and lets go of the press so that lifting the finger does not also click.
        internal void ShowHeld(int pointer)
        {
            Show();
            if (IsShowing && target.HasPointerCapture(pointer))
            {
                target.ReleasePointer(pointer);
            }
        }

        private void OnKey(KeyDownEvent e)
        {
            if (e.keyCode == KeyCode.Escape)
            {
                Hide();
            }
        }

        /// Shows the label below the target at once, if there's text and somewhere to draw it. Once the label has a
        /// size it moves above the target, or left, if below-left would leave the layer.
        internal void Show()
        {
            var layer = Layer ?? (target?.panel != null ? TopLevel(target) : null);
            if (layer == null || layer == target || string.IsNullOrEmpty(Text))
            {
                return;
            }
            label.text = Text;
            if (label.parent == layer)
            {
                // Shown already, as when focus follows a hover: place it again rather than restart below-left
                Reposition(layer);
                return;
            }
            // A label never laid out has no size, so it waits hidden for its first layout rather than show unplaced
            var size = label.layout.size;
            var known = size.x > 0f && size.y > 0f;
            label.style.visibility = known ? Visibility.Visible : Visibility.Hidden;
            MoveTo(Place(layer.WorldToLocal(target.worldBound), known ? size : Vector2.zero, Area(layer)));
            layer.Add(label);
            label.RegisterCallbackOnce<GeometryChangedEvent>(_ => Reposition(layer));
        }

        // Places the label with its laid-out size, and shows it; new text that changes its size moves it again
        private void Reposition(VisualElement layer)
        {
            if (label.parent != layer || target == null)
            {
                return;
            }
            MoveTo(Place(layer.WorldToLocal(target.worldBound), label.layout.size, Area(layer)));
            label.style.visibility = Visibility.Visible;
        }

        private static Rect Area(VisualElement layer)
        {
            return new Rect(Vector2.zero, layer.layout.size);
        }

        private void MoveTo(Vector2 position)
        {
            label.style.left = position.x;
            label.style.top = position.y;
        }

        /// Where a label of this size goes for a target, both in the layer's space: below the target's left edge;
        /// above it instead when below would leave the area and above fits; shifted left to keep its right edge in
        /// the area, but never past the area's left edge. An area with no size (not laid out) leaves it below-left.
        internal static Vector2 Place(Rect target, Vector2 size, Rect area)
        {
            var x = target.xMin;
            var y = target.yMax + Gap;
            if (!(area.width > 0f && area.height > 0f))
            {
                return new Vector2(x, y);
            }
            var above = target.yMin - Gap - size.y;
            if (y + size.y > area.yMax && above >= area.yMin)
            {
                y = above;
            }
            if (x + size.x > area.xMax)
            {
                x = area.xMax - size.x;
            }
            return new Vector2(Mathf.Max(x, area.xMin), y);
        }

        internal void Hide()
        {
            pending?.Pause();
            pending = null;
            label.RemoveFromHierarchy();
        }

        internal Label Label => label;
    }
}
