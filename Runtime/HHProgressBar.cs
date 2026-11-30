using UnityEngine;
using UnityEngine.UIElements;

namespace HootonHeroics.DesignSystem
{
    /// UXML: <hh:HHProgressBar value="40" title="Loading" tone="Pink" />, or indeterminate="true" for loading with no known end.
    [UxmlElement]
    public partial class HHProgressBar : ProgressBar
    {
        public const string UssClassName = "hh-progress-bar";
        public const string VioletUssClassName = UssClassName + "--violet";
        public const string PinkUssClassName = UssClassName + "--pink";
        public const string PeachUssClassName = UssClassName + "--peach";
        public const string IndeterminateUssClassName = UssClassName + "--indeterminate";
        public const string BandUssClassName = UssClassName + "__band";
        public const string BandHostUssClassName = UssClassName + "__band-host";

        /// Seconds for the band to cross the track once.
        public const float CycleSeconds = 1.4f;
        /// The band's width, as a percentage of the track.
        public const float BandPercent = 30f;
        private const long TickMs = 16;

        private readonly VisualElement band;
        private HHTone tone = HHTone.Teal;
        private IVisualElementScheduledItem ticker;
        private long lastTickMs = -1;

        public HHProgressBar()
        {
            AddToClassList(UssClassName);
            // The band clips inside a host of its own, not the track, because the title sits above the track and
            // a clip on the track would cut it off
            var host = new VisualElement { pickingMode = PickingMode.Ignore };
            host.AddToClassList(BandHostUssClassName);
            band = new VisualElement { pickingMode = PickingMode.Ignore };
            band.AddToClassList(BandUssClassName);
            band.style.width = Length.Percent(BandPercent);
            host.Add(band);
            this.Q(className: backgroundUssClassName)?.Add(host);
            RegisterCallback<AttachToPanelEvent>(_ => UpdateTicker());
            RegisterCallback<DetachFromPanelEvent>(_ => ticker?.Pause());
            PlaceBand();
        }

        /// Teal by default, the colour the bar had before tones.
        [UxmlAttribute]
        public HHTone Tone
        {
            get => tone;
            set
            {
                tone = value;
                HHToneClasses.Apply(this, UssClassName, value, HHTone.Teal);
            }
        }

        /// Shows a band sliding along the track instead of the value, for loading with no known end.
        [UxmlAttribute]
        public bool Indeterminate
        {
            get => ClassListContains(IndeterminateUssClassName);
            set
            {
                EnableInClassList(IndeterminateUssClassName, value);
                Phase = 0f;
                PlaceBand();
                UpdateTicker();
            }
        }

        /// Where the band is in its crossing, from 0 (off the left) to 1 (off the right).
        public float Phase { get; private set; }

        public VisualElement Band => band;

        /// The band's left edge, as a percentage of the track, for a phase: it enters from the left and leaves on the right.
        internal static float BandLeftPercent(float phase)
        {
            return -BandPercent + Mathf.Repeat(phase, 1f) * (100f + BandPercent);
        }

        /// Moves the band on by elapsedSeconds, wrapping round; under reduced motion it stands in the middle.
        internal void AdvanceBand(float elapsedSeconds)
        {
            if (!Indeterminate)
            {
                return;
            }
            Phase = InReducedMotion() ? 0.5f : Mathf.Repeat(Phase + Mathf.Max(0f, elapsedSeconds) / CycleSeconds, 1f);
            PlaceBand();
        }

        // An ancestor's class, read each tick without allocating, so switching reduced motion on stops the band at once
        private bool InReducedMotion()
        {
            for (VisualElement e = this; e != null; e = e.hierarchy.parent)
            {
                if (e.ClassListContains(HHAccessibility.ReducedMotionUssClassName))
                {
                    return true;
                }
            }
            return false;
        }

        private void PlaceBand()
        {
            band.style.left = Length.Percent(BandLeftPercent(Phase));
        }

        // One scheduled item for the bar's life, paused when it isn't needed, so the band allocates nothing per frame
        private void UpdateTicker()
        {
            if (!Indeterminate || panel == null)
            {
                ticker?.Pause();
                return;
            }
            lastTickMs = -1;
            ticker ??= schedule.Execute(Tick).Every(TickMs);
            ticker.Resume();
        }

        private void Tick(TimerState state)
        {
            if (lastTickMs >= 0)
            {
                AdvanceBand((state.now - lastTickMs) / 1000f);
            }
            lastTickMs = state.now;
        }
    }
}
