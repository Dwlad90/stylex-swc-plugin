#![allow(dead_code)]
mod fdlibm;
use std::io::BufRead;
fn main(){
  let stdin=std::io::stdin();
  for line in stdin.lock().lines(){ let line=line.unwrap(); let mut it=line.split(' ');
    let name=it.next().unwrap(); let a=f64::from_bits(u64::from_str_radix(it.next().unwrap(),16).unwrap());
    let b=it.next().map(|s| f64::from_bits(u64::from_str_radix(s,16).unwrap()));
    use fdlibm::*;
    let r=match name{"acos"=>acos(a),"acosh"=>acosh(a),"asin"=>asin(a),"asinh"=>asinh(a),"atan"=>atan(a),"atan2"=>atan2(a,b.unwrap()),"atanh"=>atanh(a),"cbrt"=>cbrt(a),"cos"=>cos(a),"cosh"=>cosh(a),"exp"=>exp(a),"expm1"=>expm1(a),"log"=>log(a),"log10"=>log10(a),"log1p"=>log1p(a),"log2"=>log2(a),"sin"=>sin(a),"sinh"=>sinh(a),"tan"=>tan(a),"tanh"=>tanh(a),_=>panic!()};
    println!("{:016x}", if r.is_nan(){0x7ff8000000000000u64}else{r.to_bits()});
  }
}
