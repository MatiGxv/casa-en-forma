package cl.familia.casaenforma;
import android.app.*;
import android.content.*;
import java.text.SimpleDateFormat;
import java.util.*;

public class Water extends BroadcastReceiver {
  private static final String TICK = "cl.familia.casaenforma.AGUA";

  static SharedPreferences prefs(Context c) { return c.getSharedPreferences("agua", Context.MODE_PRIVATE); }

  static void schedule(Context c) {
    AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
    PendingIntent pi = PendingIntent.getBroadcast(c, 1, new Intent(c, Water.class).setAction(TICK),
        PendingIntent.FLAG_UPDATE_CURRENT | 0x04000000);
    am.cancel(pi);
    SharedPreferences p = prefs(c);
    if (!p.getBoolean("on", false)) return;
    int from = p.getInt("from", 9), to = p.getInt("to", 21);
    Calendar next = Calendar.getInstance();
    next.add(Calendar.HOUR_OF_DAY, p.getInt("every", 2));
    int h = next.get(Calendar.HOUR_OF_DAY);
    boolean newDay = next.get(Calendar.DAY_OF_YEAR) != Calendar.getInstance().get(Calendar.DAY_OF_YEAR);
    if (h < from || h > to) {
      if (h > to && !newDay) next.add(Calendar.DAY_OF_YEAR, 1);
      next.set(Calendar.HOUR_OF_DAY, from);
      next.set(Calendar.MINUTE, 0);
    }
    am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next.getTimeInMillis(), pi);
  }

  private static final String DAILY = "cl.familia.casaenforma.DIARIO";

  static void scheduleDaily(Context c) {
    AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
    PendingIntent pi = PendingIntent.getBroadcast(c, 2, new Intent(c, Water.class).setAction(DAILY),
        PendingIntent.FLAG_UPDATE_CURRENT | 0x04000000);
    am.cancel(pi);
    SharedPreferences p = prefs(c);
    if (!p.getBoolean("daily", false)) return;
    Calendar next = Calendar.getInstance();
    next.set(Calendar.HOUR_OF_DAY, p.getInt("hour", 9));
    next.set(Calendar.MINUTE, 0);
    next.set(Calendar.SECOND, 0);
    if (next.getTimeInMillis() <= System.currentTimeMillis()) next.add(Calendar.DAY_OF_YEAR, 1);
    am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next.getTimeInMillis(), pi);
  }

  @Override public void onReceive(Context c, Intent i) {
    SharedPreferences p = prefs(c);
    String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    String a = i.getAction();
    if (TICK.equals(a)) {
      if (p.getBoolean("on", false) && !today.equals(p.getString("done", "")))
        notify(c, 1, "Hora de tomar agua 💧", p.getString("name", "") + ", un vaso ahora y anótalo en la app.");
      schedule(c);
    } else if (DAILY.equals(a)) {
      if (p.getBoolean("daily", false) && !today.equals(p.getString("ddone", "")))
        notify(c, 2, "Recordatorio diario 💊", p.getString("dname", "") + ", marca tus suplementos en la app.");
      scheduleDaily(c);
    } else {
      schedule(c);
      scheduleDaily(c);
    }
  }

  private void notify(Context c, int id, String title, String text) {
    try {
      NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
      Class<?> channel = Class.forName("android.app.NotificationChannel");
      Object ch = channel.getConstructor(String.class, CharSequence.class, int.class).newInstance("agua", "Recordatorio de agua", 3);
      NotificationManager.class.getMethod("createNotificationChannel", channel).invoke(nm, ch);
      PendingIntent open = PendingIntent.getActivity(c, id, new Intent(c, MainActivity.class), 0x04000000);
      Notification.Builder b = new Notification.Builder(c)
          .setSmallIcon(c.getResources().getIdentifier("drop", "drawable", c.getPackageName()))
          .setContentTitle(title)
          .setContentText(text)
          .setContentIntent(open).setAutoCancel(true);
      Notification.Builder.class.getMethod("setChannelId", String.class).invoke(b, "agua");
      nm.notify(id, b.build());
    } catch (Exception e) { android.util.Log.e("CasaEnForma", "aviso", e); }
  }
}
