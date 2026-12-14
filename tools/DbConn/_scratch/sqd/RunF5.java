import java.io.*; import java.sql.*; import java.nio.file.*; import java.util.*;
import oracle.dbtools.raptor.newscriptrunner.*;
public class RunF5 { public static void main(String[] a) throws Exception {
  Scanner in=new Scanner(System.in,"UTF-8"); String url=in.nextLine(),u=in.nextLine(),p=in.nextLine();
  Connection c=DriverManager.getConnection("jdbc:oracle:thin:@//"+url,u,p); c.setAutoCommit(false);
  String s=new String(Files.readAllBytes(Paths.get(a[0])),"UTF-8");
  ScriptExecutor x=new ScriptExecutor(s,c); ScriptRunnerContext k=new ScriptRunnerContext(); k.setBaseConnection(c); x.setScriptRunnerContext(k);
  ByteArrayOutputStream b=new ByteArrayOutputStream(); x.setOut(new BufferedOutputStream(b)); x.run();
  System.out.write(b.toByteArray()); System.out.flush(); System.exit(0); }}
