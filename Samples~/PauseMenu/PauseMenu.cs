using HootonHeroics.DesignSystem;
using UnityEngine;
using UnityEngine.UIElements;

/// A pause menu built from the design system; put it on a GameObject with a UIDocument whose panel uses hh-theme.tss.
/// Its own Pause button stands in for a key binding, so it runs under either input system.
[RequireComponent(typeof(UIDocument))]
public class PauseMenu : MonoBehaviour
{
    private VisualElement menu;
    private HHButton pause;
    private HHButton resume;
    private HHHoldButton quit;
    private HHToastStack toasts;

    private void OnEnable()
    {
        var root = GetComponent<UIDocument>().rootVisualElement;
        // The sample owns the whole document; re-enabling this component alone keeps its root, so start it empty
        root.Clear();
        root.style.flexGrow = 1;
        root.style.alignItems = Align.Center;
        root.style.justifyContent = Justify.Center;

        pause = new HHButton(Pause) { text = "Pause", Ghost = true };
        pause.style.position = Position.Absolute;
        pause.style.top = 24;
        pause.style.left = 24;
        root.Add(pause);
        root.Add(BuildMenu());
        toasts = new HHToastStack();
        root.Add(toasts);
        // Start unpaused without taking focus, which the game may want
        menu.style.display = DisplayStyle.None;
    }

    private VisualElement BuildMenu()
    {
        var card = new HHCard { Title = "Paused" };
        card.style.width = 280;
        card.Add(BuildResumeRow());
        card.Add(MenuButton("Settings", () => toasts.Show("Import the Settings sample for a settings screen"), ghost: true));
        // Holding, not a confirm dialog: one deliberate act, and nothing to dismiss
        quit = new HHHoldButton { text = "Hold to quit", HoldSeconds = 1.5f };
        quit.style.marginTop = 8;
        quit.Confirmed += () => toasts.Show("Quit chosen: a game would load its title scene here", HHToastTone.Warning);
        card.Add(quit);
        card.RegisterCallback<NavigationCancelEvent>(OnCancel);
        menu = card;
        return card;
    }

    // Cancel (Escape, or a pad's back button) goes to the focused element and bubbles here, under either input
    // system. During a hold it only lets go, so cancel can never be what quits; otherwise it resumes
    private void OnCancel(NavigationCancelEvent evt)
    {
        evt.StopPropagation();
        if (quit.IsHolding)
        {
            quit.Release();
            return;
        }
        Resume();
    }

    // Resume with a static Esc cap after it, naming the cancel key; Resume stays the button focus lands on
    private VisualElement BuildResumeRow()
    {
        var row = new VisualElement();
        row.style.flexDirection = FlexDirection.Row;
        row.style.alignItems = Align.Center;
        resume = new HHButton(Resume) { text = "Resume" };
        // The button owns the gap above it, as MenuButton's do, so the menu's spacing stays even
        resume.style.marginTop = 8;
        resume.style.flexGrow = 1;
        var esc = new HHKeyHint("Esc");
        esc.style.marginLeft = 8;
        row.Add(resume);
        row.Add(esc);
        return row;
    }

    private static HHButton MenuButton(string text, System.Action onClick, bool ghost)
    {
        var button = new HHButton(onClick) { text = text, Ghost = ghost };
        button.style.marginTop = 8;
        return button;
    }

    private void Pause()
    {
        menu.style.display = DisplayStyle.Flex;
        pause.style.display = DisplayStyle.None;
        FocusOnceShown(resume);
    }

    private void Resume()
    {
        // A hold a game started through Begin() mustn't finish, and quit, inside a hidden menu
        quit.Release();
        menu.style.display = DisplayStyle.None;
        pause.style.display = DisplayStyle.Flex;
        FocusOnceShown(pause);
    }

    // A just-displayed element can't take focus until it has been laid out, so wait for its geometry,
    // and skip it if it was hidden again first
    private static void FocusOnceShown(VisualElement element)
    {
        element.RegisterCallbackOnce<GeometryChangedEvent>(_ =>
        {
            if (element.resolvedStyle.display != DisplayStyle.None)
            {
                element.Focus();
            }
        });
    }
}
