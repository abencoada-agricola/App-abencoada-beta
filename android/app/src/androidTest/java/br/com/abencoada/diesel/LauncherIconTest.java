package br.com.abencoada.diesel;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.drawable.Drawable;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.File;
import java.io.FileOutputStream;
import org.junit.Test;
import static org.junit.Assert.assertTrue;

public class LauncherIconTest {
    @Test public void launcherKeepsBlueBetaRibbonVisible() throws Exception {
        Context context = InstrumentationRegistry.getInstrumentation().getTargetContext();
        Drawable icon = context.getPackageManager().getApplicationIcon(context.getPackageName());
        for (int size : new int[] {48, 72, 192, 384}) {
        Bitmap image = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        icon.setBounds(0, 0, size, size);
        icon.draw(new Canvas(image));
        File preview = new File(context.getExternalFilesDir(null), "launcher-beta.png");
        if (size == 384) try (FileOutputStream stream = new FileOutputStream(preview)) {
            image.compress(Bitmap.CompressFormat.PNG, 100, stream);
        }
        int blue = 0;
        for (int y = size / 2; y < size; y++) {
            for (int x = 0; x < size; x++) {
                int pixel = image.getPixel(x, y);
                if (Color.alpha(pixel) > 200 && Color.blue(pixel) > 90
                        && Color.blue(pixel) > Color.red(pixel) * 1.5
                        && Color.green(pixel) > Color.red(pixel) * 1.4) blue++;
            }
        }
        assertTrue("Android launcher cropped the blue beta ribbon at " + size + "px: " + blue,
                blue > size * size * 0.04);
        }
    }
}
