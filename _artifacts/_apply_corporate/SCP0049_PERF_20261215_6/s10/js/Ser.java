import java.nio.file.*; import java.util.*; import java.math.BigDecimal;
import com.fasterxml.jackson.databind.ObjectMapper;
public class Ser { public static void main(String[] a) throws Exception {
  for (String fn : a) {
    List<String> lines = Files.readAllLines(Path.of(fn)); String[] cols = lines.get(0).split("\t",-1);
    List<Map<String,Object>> rows = new ArrayList<>();
    for (int i=1;i<lines.size();i++){ String[] v=lines.get(i).split("\t",-1); Map<String,Object> m=new HashMap<>();
      for(int j=0;j<cols.length;j++){ String s=v[j]; m.put(cols[j], s.equals("\u0001")?null:(s.startsWith("#")?new BigDecimal(s.substring(1)):s)); } rows.add(m);}
    Map<String,Object> param=new HashMap<>(); param.put("@O_RC", rows); param.put("divisionId","81");
    ObjectMapper om=new ObjectMapper();
    for(int k=0;k<4;k++){ long t=System.nanoTime(); String s=om.writeValueAsString(param); long t2=System.nanoTime();
      byte[] b=om.writeValueAsBytes(rows); long t3=System.nanoTime();
      System.out.printf("%s rows %d run %d log-json %.2fs %.1fMB(chars) / response-json %.2fs %.1fMB%n", fn, rows.size(), k, (t2-t)/1e9, s.length()/1048576.0, (t3-t2)/1e9, b.length/1048576.0); }
  } } }
