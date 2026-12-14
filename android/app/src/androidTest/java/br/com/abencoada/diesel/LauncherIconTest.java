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
    private boolean isBlue(int pixel) {
        return Color.alpha(pixel) > 200 && Color.blue(pixel) > 90
                && Color.blue(pixel) > Color.red(pixel) * 1.5
                && Color.green(pixel) > Color.red(pixel) * 1.4;
    }

    @Test public void launcherKeepsTestFooterFlushAndLogoCentered() throws Exception {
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
                if (isBlue(pixel)) blue++;
            }
        }
        assertTrue("Android launcher cropped the blue beta ribbon at " + size + "px: " + blue,
                blue > size * size * 0.04);
        assertTrue("White gap below the teste footer at " + size + "px",
                isBlue(image.getPixel(size / 2, size - 2)));
        int left = size, right = 0, top = size, bottom = 0;
        for (int y = 0; y < size * 0.8; y++) for (int x = 0; x < size; x++) {
            int pixel = image.getPixel(x, y);
            if (Color.alpha(pixel) > 200 && Color.green(pixel) > Color.blue(pixel) + 40) {
                left = Math.min(left, x); right = Math.max(right, x);
                top = Math.min(top, y); bottom = Math.max(bottom, y);
            }
        }
        assertTrue("Logo is not horizontally centered", Math.abs((left + right) / 2.0 - size / 2.0) < size * 0.08);
        assertTrue("Logo is not centered above the footer", Math.abs((top + bottom) / 2.0 - size * 0.4) < size * 0.08);
        }
    }
}
