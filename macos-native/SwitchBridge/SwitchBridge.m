#import "SwitchBridge.h"
#import <ApplicationServices/ApplicationServices.h>
#import <math.h>

// Global display coordinates. No implicit Accessibility prompt, click, or event taps.
bool TSPostPointer(double x, double y, bool enabled) {
    if (!enabled || !isfinite(x) || !isfinite(y) || !AXIsProcessTrusted()) return false;
    CGPoint p = CGPointMake(x, y);
    if (!CGRectContainsPoint(CGDisplayBounds(CGMainDisplayID()), p)) return false;
    CGEventRef event = CGEventCreateMouseEvent(NULL, kCGEventMouseMoved, p, kCGMouseButtonLeft);
    if (!event) return false;
    CGEventPost(kCGHIDEventTap, event);
    CFRelease(event);
    return true;
}
