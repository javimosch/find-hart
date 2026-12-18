/* GTK + WebKitGTK window. The whole event loop lives here, so no C callback
   ever has to reach MFL. */
#include <gtk/gtk.h>
#include <webkit2/webkit2.h>
#include <stdint.h>

static gboolean fas_key(GtkWidget *w, GdkEventKey *e, gpointer d) {
  (void)d;
  if ((e->state & GDK_CONTROL_MASK) && (e->keyval == GDK_KEY_q || e->keyval == GDK_KEY_w)) {
    gtk_widget_destroy(w);
    return TRUE;
  }
  return FALSE;
}

static int64_t fas_window(const char *url, const char *title) {
  if (!gtk_init_check(0, NULL)) return 1;
  g_set_prgname("find-hart");
  GtkWidget *win = gtk_window_new(GTK_WINDOW_TOPLEVEL);
  gtk_window_set_title(GTK_WINDOW(win), title);
  gtk_window_set_default_size(GTK_WINDOW(win), 1000, 720);
  gtk_window_set_icon_name(GTK_WINDOW(win), "system-search");
  GtkWidget *view = webkit_web_view_new();
  gtk_container_add(GTK_CONTAINER(win), view);
  g_signal_connect(win, "destroy", G_CALLBACK(gtk_main_quit), NULL);
  g_signal_connect(win, "key-press-event", G_CALLBACK(fas_key), NULL);
  webkit_web_view_load_uri(WEBKIT_WEB_VIEW(view), url);
  gtk_widget_show_all(win);
  gtk_widget_grab_focus(view);
  gtk_main();
  return 0;
}
